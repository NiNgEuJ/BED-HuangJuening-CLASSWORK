const authorModel=require('../models/authorModel');

async function getAllAuthors(req,res) {
    try {
        const authors=await authorModel.getAllAuthors();
        res.status(200).json(authors);
    } catch (err) {
        console.error(err);
        res.status(500).json({error:'Database error'});
    }
}

async function getAuthorById(req,res) {
    const authorId=parseInt(req.params.id,10);
    if (Number.isNaN(authorId)) {
        return res.status(400).json({error:'Invalid id'});
    }

    try {
        const author=await authorModel.getAuthorById(authorId);
        if (!author) {
            return res.status(404).json({error:'Not found'});
        }
        res.status(200).json(author);
    } catch (err) {
        console.error('SQL ERROR: ',err);
        res.status(500).json({error:'Database error'});
    }
}

async function createAuthor(req,res) {
    const {id,name}=req.body || {};
    if (!name) {
        return res.status(400).json({error:'Name is required'});
    }

    try {
        const created=await authorModel.createAuthor({id,name});
        res.status(201).json(created);
    } catch (err) {
        console.error(err);
        res.status(500).json({error:'Database error'});
    }
}

async function updateAuthor(req,res) {
    const authorId=parseInt(req.params.id,10);
    const {name}=req.body || {};
    if (Number.isNaN(authorId)) {
        return res.status(400).json({error:'Invalid id'});
    }
    if (!name) {
        return res.status(400).json({error:'Name is required'});
    }

    try {
        const updated=await authorModel.updateAuthor(authorId,name);
        if (!updated) {
            return res.status(404).json({error:'Not found'});
        }
        res.status(200).json({updated:true});
    } catch (err) {
        console.error(err);
        res.status(500).json({error:'Database error'});
    }
}

async function deleteAuthor(req,res) {
    const authorId=parseInt(req.params.id,10);
    if (Number.isNaN(authorId)) {
        return res.status(400).json({error:'Invalid id'});
    }

    try {
        const deleted=await authorModel.deleteAuthor(authorId);
        if (!deleted) {
            return res.status(404).json({error:'Not found'});
        }
        res.status(204).send();
    } catch (err) {
        console.error(err);
        res.status(500).json({error:'Database error'});
    }
}

async function getBooksByAuthor(req,res) {
    const authorId=parseInt(req.params.id,10);
    if (Number.isNaN(authorId)) {
        return res.status(400).json({error:'Invalid id'});
    }

    try {
        const author=await authorModel.getAuthorById(authorId);
        if (!author) {
            return res.status(404).json({error:'Not found'});
        }

        const books=await authorModel.getBookByAuthor(authorId);
        res.status(200).json(books);
    } catch (err) {
        console.error(err);
        res.status(500).json({error:'Database error'});
    }
}

module.exports={getAllAuthors,getAuthorById,createAuthor,updateAuthor,deleteAuthor,getBooksByAuthor};