
const pool = require("./config/db");

async function testDatabase() {
    try {
        const result = await pool.query(
            "SELECT current_database() AS database, current_user AS user"
        );

        console.log("NEXUS DATABASE CONNECTION SUCCESSFUL!");
        console.log(result.rows[0]);

    } catch (error) {
        console.error("DATABASE CONNECTION FAILED:");
        console.error(error.message);

    } finally {
        await pool.end();
    }
}

testDatabase();
