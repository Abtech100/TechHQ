// MongoDB Playground
// Use Ctrl+Space inside a snippet or a string literal to trigger completions.

// The current database to use.
use('test');

// Create a new document in the collection.
db.getCollection('users').insertOne({'Email': 'abiodune752@gmail.com',
    'Name': 'abiodun',
    'Password': 'Neo212.com',
    'Role': 'admin',
    'CreatedAt': new Date()
});
