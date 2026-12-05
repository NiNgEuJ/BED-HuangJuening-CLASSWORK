const sql=require('mssql');
const dbConfig=require('../bookcat-api/dbConfig');

async function getCopy(isbn,copyNo) {
    let connection;
    try {
        connection=await sql.connect(dbConfig);
        const result=await connection.request()
            .input('isbn',sql.Char(10), isbn)
            .input('copyNo',sql.TinyInt, copyNo)
            .query(
                'SELECT ISBN,CopyNo,RentalRate,Status FROM BookCopy WHERE ISBN=@isbn AND CopyNo=@copyNo'
            );
        return result.recordset[0] || null;
    } finally {
        if (connection) await connection.close();
    }
}

async function updateRate(isbn,copyNo,rentalRate) {
    let connection;
    try {
        connection=await sql.connect(dbConfig);
        const request=connection.request();
        request.input('isbn',sql.Char(10), isbn);
        request.input('copyNo',sql.TinyInt, copyNo);
        request.input('rentalRate',sql.SmallMoney, rentalRate);
        const result=await request.query(
        'UPDATE BookCopy SET RentalRate=@rentalRate OUTPUT INSERTED.*WHERE ISBN=@isbn AND CopyNo=@copyNo'
        );
        return result.recordset[0] || null;
    } finally {
        if (connection) await connection.close();
    }
}

async function deleteCopy(isbn,copyNo) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result=await connection.request()
            .input('isbn', sql.Char(10), isbn)
            .input('copyNo', sql.TinyInt, copyNo)
            .query(
                'DELETE FROM BookCopy WHERE ISBN=@isbn AND CopyNo=@copyNo'
            );
        return (result.rowsAffected[0] || 0) > 0;
    } finally {
        if (connection) await connection.close();
    }
}

//Check helper: checkAvailable looks the copy up. It gives back null if there is no such copy, true if it is free (Status 'D') and false if it is taken.
async function checkAvailable(isbn,copyNo) {
    let connection;
    try {
        connection=await sql.connect(dbConfig);
        const result=await connection.request()
            .input('isbn',sql.Char(10),isbn)
            .input('copyNo',sql.TinyInt,copyNo)
            .query('SELECT Status FROM BookCopy WHERE ISBN=@isbn AND CopyNo=@copyNo');
        if (!result.recordset[0]) return null;
        return result.recordset[0].Status==='D';
    } finally {
        if (connection) await connection.close();
    }
}

//Write helper: markRented sets the copy's Status to 'M'.
async function markRented(isbn,copyNo) {
    let connection;
    try {
        connection=await sql.connect(dbConfig);
        await connection.request()
        .input('isbn',sql.Char(10),isbn)
        .input('copyNo',sql.TinyInt,copyNo)
        .query("UPDATE BookCopy SET Status='M' WHERE ISBN=@isbn AND CopyNo=@copyNo");
    } finally {
        if (connection) await connection.close();
    }
}

//Return helper: markReturned sets the copy's Status to 'D'.
async function markReturned(isbn,copyNo) {
    let connection;
    try {
        connection=await sql.connect(dbConfig);
        await connection.request()
        .input('isbn',sql.Char(10),isbn)
        .input('copyNo',sql.TinyInt,copyNo)
        .query("UPDATE BookCopy SET Status='D' WHERE ISBN=@isbn AND CopyNo=@copyNo");
    } finally {
        if (connection) await connection.close();
    }
}

async function addCopy(isbn,copyNo,rentalRate) {
    let connection;
    try {
        connection=await sql.connect(dbConfig);
        const result=await connection.request()
            .input('isbn',sql.Char(10),isbn)
            .input('copyNo',sql.TinyInt,copyNo)
            .input('rentalRate',sql.SmallMoney,rentalRate)
            .query(`INSERT INTO BookCopy (ISBN,CopyNo,RentalRate,Status) OUTPUT INSERTED.*VALUES(@isbn,@copyNo,@rentalRate,'D')`);
        return result.recordset[0] || null;
    } finally {
        if (connection) await connection.close();
    }
}

//markRented() and markReturned(): same shape
module.exports={getCopy,updateRate,deleteCopy,checkAvailable,markRented,markReturned,addCopy};