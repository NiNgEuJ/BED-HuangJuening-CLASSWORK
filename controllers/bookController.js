const sql=require('mssql');
const dbConfig=require('../bookcat-api/dbConfig');
const bookModel=require('../models/bookModel');

async function getAllBooks(req, res) {
  try {
    const books = await bookModel.getAllBooks(req.query.title);
    res.status(200).json(books);
  } catch (err) {
    console.error(err);
    res.status(500).json({error:'Server error' });
  }
}

async function getBookByIsbn(req,res) {
try {
    const book=await bookModel.getBookByIsbn(req.params.isbn);
    if (!book) {
      return res.status(404).json({error:'Not found'});
    }
    res.status(200).json(book);
  } catch (err) {
    console.error(err);
    res.status(500).json({error:'Database error'});
  }
}

async function createBook(req,res) {
    try {
        const createdBook=await bookModel.createBook(req.body);
        res.status(201).json(createdBook);
    } catch (err) {
        console.error(err);
        res.status(500).json({error:'Database error'});
    }
}

module.exports={getAllBooks,getBookByIsbn,createBook};