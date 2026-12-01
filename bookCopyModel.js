async function addCopy(isbn,copyNo,rentalRate) {
    let connection;
    try {
        connection=await sql.connect(dbConfig);
        const result=await connection.request()
            .input('isbn',sql.Char(10),isbn)
            .input('copyNo',sql.TinyInt,copyNo)
            .input('rentalRate',sql.SmallMoney,rentalRate)
            .query(`INSERT INTO BookCopy (ISBN,CopyNo,RentalRate,Status) OUTPUT INSERTED.*VALUES(@isbn,@copyNo,@rentalRate,'D')`);
        return result.recordset[0];
    } finally {
        if (connection) await connection.close();
    }
}