const addCopySchema=Joi.object({
    isbn: Joi.string().length(10).required(),
    copyNo: Joi.number().integer().min(1).max(255).required(),
    rentalRate: Joi.number().min(2.5).required(),
});

async function createCopy(req,res) {
    const body=req.body || {};
    const{error,value}=addCopySchema.validate({
        isbn: req.params.isbn,
        copyNo: body.copyNo,
        rentalRate: body.rentalRate,
    });
    if(error)return res.status(400).json({error:error.details[0].message});

    const bookModel=require('../models/bookModel');
    const bookCopyModel=require('../models/bookCopyModel');

    try {
        const book=await bookModel.getBookByIsbn(value,isbn);
        if(!book)return res.status(404).json({error:'Not found'});

        const existing=await bookCopymodel.getCopy(value.isbn,value.copyNo);
        if(existing)return res.status(409).json({error:'Copy already exists'});

        const copy=await bookCopyModel.addCopy(
            value.isbn,value.copyNo,value.rentalRate);
        res.status(201).json(copy);
    }catch(err) {
        console.error(err);
        res.status(500).json({error:'Database error'});
    }
}