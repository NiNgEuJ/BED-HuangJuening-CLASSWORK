const Joi=require('joi'); //Joi checks the shape of the request(400). A lookup checks the row is real(404).
const bookModel=require('../models/bookModel');
const bookCopyModel=require('../models/bookCopyModel');

const copySchema=Joi.object({
    isbn:Joi.string().length(10).required(),
    copyNo:Joi.number().integer().min(1).required()
});

const addCopySchema=Joi.object({
    isbn: Joi.string().length(10).required(),
    copyNo: Joi.number().integer().min(1).max(255).required(),
    rentalRate: Joi.number().min(2.5).required(),
});

async function getCopy(req,res) {
    const {error,value}=copySchema.validate(req.params);
    if (error) return res.status(400).json({error:error.details[0].message});

    try {
        const copy=await bookCopyModel.getCopy(value.isbn,value.copyNo);
        if (!copy) return res.status(404).json({error:'Not found'});
        res.status(200).json(copy);
    } catch (err) {
        console.error(err);
        res.status(500).json({error:'Database error'});
    }
}

async function updateRate(req,res) {
    let connection;
    try {
        connection=await sql.connect(dbConfig);
        const request=connection.request();
        request.input('isbn',sql.Char(10),req.params.isbn);
        request.input('copyNo',sql.TinyInt,req.params.copyNo);
        request.input('rentalRate',sql.SmallMoney,req.body.rentalRate);
        const result=await request.query('UPDATE BookCopy SET RentalRate=@rentalRate OUTPUT INSERTED.*WHERE ISBN=@isbn AND CopyNo=@copyNo'
        );
        if (result.rowsAffected[0]===0) {
            return res.status(404).json({error:'Not found'});
        }
        res.status(200).json(result.recordset[0]);
    } catch(err) {
        console.error(err);
        res.status(500).json({error:'Database error'});
    } finally {
        if (connection) await connection.close();
    }
}

async function deleteCopy(req,res) {
    const {error,value}=copySchema.validate(req.params);
    if (error) return res.status(400).json({error:error.details[0].message});

    try {
        const deleted=await bookCopyModel.deleteCopy(value.isbn,value.copyNo);
        if (!deleted) return res.status(404).json({error:'Not found'});
        res.status(204).send();
    } catch (err) {
        console.error(err);
        res.status(500).json({error:'Database error'});
    }
}

async function rentCopy(req,res) {
    const {error,value}=copySchema.validate(req.params);
    if (error) return res.status(400).json({error:error.details[0].message});
    try {
        const available=await bookCopyModel.checkAvailable(value.isbn,value.copyNo);
        if (available===null) return res.status(404).json({error:'Not found'});
        if (available===false)
            return res.status(409).json({error:'Copy is already rented'});
        await bookCopyModel.markRented(value.isbn,value.copyNo);
        res.status(200).json({ISBN:value.isbn,copyNo:value.copyNo,Status:'M'});
    } catch(err) {
        console.error(err);
        res.status(500).json({error:'Database error'});
    }
}

async function returnCopy(req,res) {
    const {error,value}=copySchema.validate(req.params);
    if (error) return res.status(400).json({error:error.details[0].message});
    
    try {
        const available=await bookCopyModel.checkAvailable(value.isbn,value.copyNo);
        if (available===null) return res.status(404).json({error:'Not found'});
        if (available===true) {
            return res.status(409).json({error:'Copy is not rented'});
        }   
        await bookCopyModel.markReturned(value.isbn,value.copyNo);
        res.status(200).json({ISBN:value.isbn,copyNo:value.copyNo,Status:'D'});
    } catch(err) {
        console.error(err);
        res.status(500).json({error:'Database error'});
    }
}

async function createCopy(req,res) {
    const body=req.body || {};
    const{error,value}=addCopySchema.validate({
        isbn: req.params.isbn,
        copyNo: body.copyNo,
        rentalRate: body.rentalRate,
    });
    if(error)return res.status(400).json({error:error.details[0].message});

    try {
        const book=await bookModel.getBookByIsbn(value.isbn);
        if(book===null)return res.status(404).json({error:'Not found'});

	const existing=await bookCopyModel.getCopy(value.isbn,value.copyNo);
	if (existing!==null) return res.status(409).json({error:'Copy already exists'});
	
	const copy=await bookCopyModel.addCopy(value.isbn, value.copyNo, value.rentalRate);
	res.status(201).json(copy);
    }catch(err) {
        console.error(err);
        res.status(500).json({error:'Database error'});
    }
}

module.exports={getCopy,updateRate,deleteCopy,rentCopy,returnCopy,createCopy};