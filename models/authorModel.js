const sql=require('mssql');
const dbConfig=require('../bookcat-api/dbConfig');

async function getAllAuthors() {
    let connection;
    try {
        connection=await sql.connect(dbConfig);
        const result=await connection.request().query('SELECT AuthorID,Name FROM Author');
        return result.recordset;
    } finally {
        if (connection) await connection.close();
    }
}

async function getAuthorById(id) {
    let connection;
    try {
        connection=await sql.connect(dbConfig);
        const result=await connection.request()
            .input('id',sql.Int,id)
            .query('SELECT AuthorID,Name FROM Author WHERE AuthorID=@id');
        return result.recordset[0] || null;
    } finally {
        if (connection) await connection.close();
    }
}

async function createAuthor({id,name}) {
    let connection;
    try {
        connection=await sql.connect(dbConfig);
        const request=await connection.request()
        if (id!==undefined && id!==null) {
            request.input('id',sql.Int,id);
        }
        request.input('name',sql.VarChar(100),name);

        const query=(id!==undefined && id!==null)
            ? 'INSERT INTO Author(AuthorID,Name) OUTPUT INSERTED.*VALUES(@id,@name)'
            : 'INSERT INTO Author(Name) OUTPUT INSERTED.*VALUES(@name)';
        
        const result=await request.query(query);
        return result.recordset[0];
    } finally {
        if (connection) await connection.close();
    }
}

async function updateAuthor(id,name) {
    let connection;
    try {
        connection=await sql.connect(dbConfig);
        const request=await connection.request()
            .input('id',sql.Int,id)
            .input('name',sql.VarChar(100),name)
            .query('UPDATE Author SET Name=@name WHERE AuthorID=@id');
        return (result.rowsAffected[0] || 0)>0;   
    } finally {
        if (connection) await connection.close();
    }
}

async function deleteAuthor(id) {
    let connection;
    try {
        connection=await sql.connect(dbConfig);
        const request=await connection.request()
            .input('id',sql.Int,id)
            .query('DELETE FROM Author WHERE AuthorID=@id');
        return (result.rowsAffected[0] || 0)>0;
    } finally {
        if (connection) await connection.close();
    }
}

async function getBooksByAuthor(authorId) {
    let connection;
    try {
        connection=await sql.connect(dbConfig);
        const request=await connection.request()
            .input('authorId',sql.Int,authorId)
            .query(`SELECT b.ISBN,b.Title,b.YearPublish,b.PublisherID,b.BookCat FROM Book b INNER JOIN BookAuthor ba ON b.ISBN=ba.ISBN WHERE ba.AuthorID=@authorId`);
        return result.recordset;
    } finally {
        if (connection) await connection.close();
    }
}

module.exports={getAllAuthors,getAuthorById,createAuthor,updateAuthor,deleteAuthor,getBooksByAuthor};