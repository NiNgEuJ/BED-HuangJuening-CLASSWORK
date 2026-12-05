const express=require('express');
const bookController=require('../controllers/bookController');
const bookCopyController=require('../controllers/bookCopyController');
const authorController=require('../controllers/authorController');

const sql=require('mssql');
const dbConfig=require('../bookcat-api/dbConfig');

const app=express();
app.use(express.json());

app.get('/books',bookController.getAllBooks); //GET all books
app.get('/books/:isbn',bookController.getBookByIsbn); //GET one book by ISBN
app.post('/books',bookController.createBook); //POST a new book and its author, in one transaction

app.get('/books/:isbn/copies/:copyNo',bookCopyController.getCopy) //GET one copy of a book
app.put('/books/:isbn/copies/:copyNo',bookCopyController.updateRate) //PUT change one copy's rental rate
app.delete('/books/:isbn/copies/:copyNo',bookCopyController.deleteCopy) //DELETE one copy of a book

app.put('/books/:isbn/copies/:copyNo/rent',bookCopyController.rentCopy) //Rent route calls the check, reads its answer, and only then calls the write.
app.put('/books/:isbn/copies/:copyNo/return',bookCopyController.returnCopy) //Return route

app.get('/authors',authorController.getAllAuthors); //GET all authors
app.get('/authors/:id',authorController.getAuthorById); //GET one author by ID
app.post('/authors',authorController.createAuthor); //POST a new author
app.put('/authors/:id',authorController.updateAuthor); //PUT change one author
app.delete('/authors/:id',authorController.deleteAuthor); //DELETE one author
app.get('/authors/:id/books',authorController.getBooksByAuthor); //GET one author by book

app.post('/books/:isbn/copies',bookCopyController.createCopy)

app.listen(3000,() => {console.log('Listening on port 3000');});