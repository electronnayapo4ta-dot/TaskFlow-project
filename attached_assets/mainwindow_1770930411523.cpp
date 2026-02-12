#include "mainwindow.h"
#include "ui_mainwindow.h"
#include <QMessageBox>
#include <QInputDialog>
#include <QMouseEvent>
#include <QDir>
#include <QStandardPaths>
#include <QRegularExpression>

MainWindow::MainWindow(QWidget *parent)
    : QMainWindow(parent)
    , ui(new Ui::MainWindow)
    , model(new QStandardItemModel(this))
    , proxyModel(new QSortFilterProxyModel(this))
{
    ui->setupUi(this);

    // Setup the model
    model->setHorizontalHeaderLabels({"Item", "Status", "Category"});
    
    // Setup proxy model for filtering
    proxyModel->setSourceModel(model);
    proxyModel->setFilterKeyColumn(2); // Filter by category column
    proxyModel->setFilterCaseSensitivity(Qt::CaseInsensitive);
    
    ui->listView->setModel(proxyModel);
    ui->listView->viewport()->installEventFilter(this);

    // Enable item selection and make it select full rows
    ui->listView->setSelectionMode(QAbstractItemView::SingleSelection);
    ui->listView->setSelectionBehavior(QAbstractItemView::SelectRows);

    // Connect the double-click signal
    connect(ui->listView, &QListView::doubleClicked, this, &MainWindow::on_listView_doubleClicked);

    // Connect category signals
    connect(ui->categoryComboBox, QOverload<int>::of(&QComboBox::currentIndexChanged),
            this, &MainWindow::on_categoryComboBox_currentIndexChanged);

    // Initialize default categories
    categories = QStringList({"All", "Urgent", "Shopping", "Travel", "Work", "Personal"});
    currentCategory = "All";
    
    // Load saved categories and items
    loadCategories();
    updateCategoryComboBox();
    loadItems();
    updateStatus();
}

MainWindow::~MainWindow()
{
    saveItems();
    saveCategories();
    delete model;
    delete proxyModel;
    delete ui;
}

bool MainWindow::eventFilter(QObject *obj, QEvent *event)
{
    if (obj == ui->listView->viewport() && event->type() == QEvent::MouseButtonDblClick) {
        QMouseEvent *mouseEvent = static_cast<QMouseEvent*>(event);
        QModelIndex index = ui->listView->indexAt(mouseEvent->pos());
        if (index.isValid()) {
            on_listView_doubleClicked(index);
            return true;
        }
    }
    return QMainWindow::eventFilter(obj, event);
}

void MainWindow::on_addButton_clicked()
{
    bool ok;
    QString text = QInputDialog::getText(this, "Add Item",
                                       "Item name:", QLineEdit::Normal,
                                       "", &ok,
                                       Qt::Dialog);

    if (ok && !text.isEmpty()) {
        QList<QStandardItem*> items;
        items.append(new QStandardItem(text));
        items.append(new QStandardItem("Pending"));
        
        // Add category (default to current category if not "All")
        QString itemCategory = (currentCategory == "All") ? "Personal" : currentCategory;
        items.append(new QStandardItem(itemCategory));
        
        model->appendRow(items);
        saveItems();
        updateStatus();
        filterItemsByCategory();
    }
}

void MainWindow::on_removeButton_clicked()
{
    QModelIndexList selected = ui->listView->selectionModel()->selectedIndexes();
    if (selected.isEmpty()) {
        QMessageBox::warning(this, "Warning", "Please select an item to remove.");
        return;
    }
    
    QModelIndex proxyIndex = selected.first();
    QModelIndex sourceIndex = proxyModel->mapToSource(proxyIndex);
    model->removeRow(sourceIndex.row());
    saveItems();
    updateStatus();
}

void MainWindow::on_clearButton_clicked()
{
    if (model->rowCount() == 0) {
        return;
    }
    
    QMessageBox::StandardButton reply;
    reply = QMessageBox::question(this, "Clear List", "Are you sure you want to clear all items?",
                                QMessageBox::Yes | QMessageBox::No);
    if (reply == QMessageBox::Yes) {
        model->clear();
        model->setHorizontalHeaderLabels({"Item", "Status", "Category"});
        saveItems();
        updateStatus();
    }
}

void MainWindow::on_saveButton_clicked()
{
    saveItems();
    saveCategories();
    QMessageBox::information(this, "Success", "Todo list saved successfully!");
}

void MainWindow::on_loadButton_clicked()
{
    loadItems();
    filterItemsByCategory();
    updateStatus();
}

void MainWindow::on_listView_doubleClicked(const QModelIndex &index)
{
    if (!index.isValid()) return;

    // Get the source index from proxy index
    QModelIndex sourceIndex = proxyModel->mapToSource(index);
    int row = sourceIndex.row();

    // Get the item and status
    QStandardItem *item = model->item(row, 0);
    QStandardItem *statusItem = model->item(row, 1);

    if (!item || !statusItem) return;

    // Toggle status
    if (statusItem->text() == "Completed") {
        statusItem->setText("Pending");
        item->setForeground(Qt::black);
    } else {
        statusItem->setText("Completed");
        item->setForeground(Qt::gray);
    }

    saveItems();
    updateStatus();
}

void MainWindow::loadItems()
{
    model->clear();
    model->setHorizontalHeaderLabels({"Item", "Status", "Category"});

    QFile file(storageFilePath());
    if (!file.open(QIODevice::ReadOnly | QIODevice::Text)) {
        return;
    }

    QTextStream in(&file);
    while (!in.atEnd()) {
        QString line = in.readLine();
        QStringList parts = line.split("|");
        if (parts.size() == 3) {
            QList<QStandardItem*> items;
            QStandardItem *item = new QStandardItem(parts[0]);
            QStandardItem *statusItem = new QStandardItem(parts[1]);
            QStandardItem *categoryItem = new QStandardItem(parts[2]);

            if (parts[1] == "Completed") {
                item->setForeground(Qt::gray);
            } else {
                item->setForeground(Qt::black);
            }

            items << item << statusItem << categoryItem;
            model->appendRow(items);
        }
    }

    file.close();
}
void MainWindow::saveItems()
{
    QFile file(storageFilePath());
    if (!file.open(QIODevice::WriteOnly | QIODevice::Text)) {
        QMessageBox::critical(this, "Error", "Could not save todo list!");
        return;
    }
    
    QTextStream out(&file);
    for (int i = 0; i < model->rowCount(); ++i) {
        QString item = model->index(i, 0).data().toString();
        QString status = model->index(i, 1).data().toString();
        QString category = model->index(i, 2).data().toString();
        out << item << "|" << status << "|" << category << "\n";
    }
    
    file.close();
}

void MainWindow::updateStatus()
{
    int total = proxyModel->rowCount();
    int completed = 0;
    
    for (int i = 0; i < total; ++i) {
        QModelIndex proxyIndex = proxyModel->index(i, 1);
        if (proxyIndex.data().toString() == "Completed") {
            completed++;
        }
    }
    
    ui->statusbar->showMessage(QString("Items: %1 | Completed: %2 | Pending: %3")
                              .arg(total).arg(completed).arg(total - completed));
}

QString MainWindow::storageFilePath() const
{
    QString storageDir = QStandardPaths::writableLocation(QStandardPaths::AppDataLocation);
    if (storageDir.isEmpty()) {
        storageDir = QDir::homePath();
    }

    QDir dir(storageDir);
    if (!dir.exists()) {
        dir.mkpath(".");
    }

    return dir.filePath("todo_list.txt");
}

QString MainWindow::categoriesFilePath() const
{
    QString storageDir = QStandardPaths::writableLocation(QStandardPaths::AppDataLocation);
    if (storageDir.isEmpty()) {
        storageDir = QDir::homePath();
    }

    QDir dir(storageDir);
    if (!dir.exists()) {
        dir.mkpath(".");
    }

    return dir.filePath("categories.txt");
}

void MainWindow::loadCategories()
{
    QFile file(categoriesFilePath());
    if (!file.open(QIODevice::ReadOnly | QIODevice::Text)) {
        return;
    }

    QTextStream in(&file);
    categories.clear();
    while (!in.atEnd()) {
        QString line = in.readLine().trimmed();
        if (!line.isEmpty()) {
            categories.append(line);
        }
    }

    file.close();
    
    // Ensure "All" category exists
    if (!categories.contains("All")) {
        categories.prepend("All");
    }
}

void MainWindow::saveCategories()
{
    QFile file(categoriesFilePath());
    if (!file.open(QIODevice::WriteOnly | QIODevice::Text)) {
        return;
    }
    
    QTextStream out(&file);
    for (const QString &category : categories) {
        if (category != "All") {
            out << category << "\n";
        }
    }
    
    file.close();
}

void MainWindow::updateCategoryComboBox()
{
    ui->categoryComboBox->clear();
    ui->categoryComboBox->addItems(categories);
    
    // Set current category
    int index = categories.indexOf(currentCategory);
    if (index >= 0) {
        ui->categoryComboBox->setCurrentIndex(index);
    }
}

void MainWindow::filterItemsByCategory()
{
    if (currentCategory == "All") {
        proxyModel->setFilterRegularExpression(""); // Show all items
    } else {
        proxyModel->setFilterRegularExpression(QRegularExpression("^" + QRegularExpression::escape(currentCategory) + "$"));
    }
}

void MainWindow::on_categoryComboBox_currentIndexChanged(int index)
{
    if (index >= 0 && index < categories.size()) {
        currentCategory = categories[index];
        filterItemsByCategory();
    }
}

void MainWindow::on_addCategoryButton_clicked()
{
    bool ok;
    QString categoryName = QInputDialog::getText(this, "Add Category",
                                                "Category name:", QLineEdit::Normal,
                                                "", &ok,
                                                Qt::Dialog);

    if (ok && !categoryName.trimmed().isEmpty()) {
        categoryName = categoryName.trimmed();
        
        // Check if category already exists
        if (categories.contains(categoryName)) {
            QMessageBox::warning(this, "Warning", "Category already exists!");
            return;
        }
        
        categories.append(categoryName);
        saveCategories();
        updateCategoryComboBox();
    }
}

void MainWindow::on_editCategoryButton_clicked()
{
    if (currentCategory == "All") {
        QMessageBox::information(this, "Info", "Cannot edit 'All' category!");
        return;
    }
    
    bool ok;
    QString newCategoryName = QInputDialog::getText(this, "Edit Category",
                                                    "New category name:", QLineEdit::Normal,
                                                    currentCategory, &ok,
                                                    Qt::Dialog);

    if (ok && !newCategoryName.trimmed().isEmpty()) {
        newCategoryName = newCategoryName.trimmed();
        
        // Check if new name already exists
        if (newCategoryName != currentCategory && categories.contains(newCategoryName)) {
            QMessageBox::warning(this, "Warning", "Category already exists!");
            return;
        }
        
        // Update category name in list
        int index = categories.indexOf(currentCategory);
        if (index >= 0) {
            categories[index] = newCategoryName;
            
            // Update all items with this category
            for (int i = 0; i < model->rowCount(); ++i) {
                if (model->index(i, 2).data().toString() == currentCategory) {
                    model->setData(model->index(i, 2), newCategoryName);
                }
            }
            
            currentCategory = newCategoryName;
            saveCategories();
            saveItems();
            updateCategoryComboBox();
        }
    }
}

void MainWindow::on_deleteCategoryButton_clicked()
{
    if (currentCategory == "All") {
        QMessageBox::information(this, "Info", "Cannot delete 'All' category!");
        return;
    }
    
    QMessageBox::StandardButton reply;
    reply = QMessageBox::question(this, "Delete Category", 
                                  QString("Are you sure you want to delete category '%1'?\n\n"
                                         "Items in this category will be moved to 'Personal'.")
                                  .arg(currentCategory),
                                  QMessageBox::Yes | QMessageBox::No);
    
    if (reply == QMessageBox::Yes) {
        // Move all items in this category to "Personal"
        for (int i = 0; i < model->rowCount(); ++i) {
            if (model->index(i, 2).data().toString() == currentCategory) {
                model->setData(model->index(i, 2), "Personal");
            }
        }
        
        // Remove category from list
        categories.removeAll(currentCategory);
        
        // Ensure "Personal" category exists
        if (!categories.contains("Personal")) {
            categories.append("Personal");
        }
        
        currentCategory = "All";
        saveCategories();
        saveItems();
        updateCategoryComboBox();
        filterItemsByCategory();
    }
}

