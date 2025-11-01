// queries.js - Node.js MongoDB script for Week 1 assignment

const { MongoClient } = require('mongodb');

// Connection URI
const uri = 'mongodb://localhost:27017';

// Database and collection
const dbName = 'plp_bookstore';
const collectionName = 'books';

const client = new MongoClient(uri);

async function main() {
  try {
    await client.connect();
    console.log('Connected to MongoDB');

    const db = client.db(dbName);
    const books = db.collection(collectionName);

    // ----------------------
    // Task 2: CRUD Operations
    // ----------------------

    // Insert sample document (if needed)
    // await books.insertOne({
    //   title: "Sample Book",
    //   author: "Author Name",
    //   genre: "Fiction",
    //   published_year: 2020,
    //   price: 20,
    //   in_stock: true,
    //   pages: 300,
    //   publisher: "Sample Publisher"
    // });

    // Find all Fiction books
    const fictionBooks = await books.find({ genre: "Fiction" }).toArray();
    console.log('Fiction books:', fictionBooks);

    // Find books published after 1950
    const recentBooks = await books.find({ published_year: { $gt: 1950 } }).toArray();
    console.log('Books published after 1950:', recentBooks);

    // Find books by George Orwell
    const orwellBooks = await books.find({ author: "George Orwell" }).toArray();
    console.log('Books by George Orwell:', orwellBooks);

    // Update the price of "1984"
    await books.updateOne({ title: "1984" }, { $set: { price: 11.99 } });
    console.log('Updated price of "1984"');

    // Delete "Animal Farm"
    await books.deleteOne({ title: "Animal Farm" });
    console.log('Deleted "Animal Farm"');

    // ----------------------
    // Task 3: Advanced Queries
    // ----------------------

    // Books in stock and published after 2010
    const inStockRecent = await books.find({ in_stock: true, published_year: { $gt: 2010 } }).toArray();
    console.log('In stock books after 2010:', inStockRecent);

    // Projection: title, author, price
    const projectedBooks = await books.find({}, { projection: { title: 1, author: 1, price: 1, _id: 0 } }).toArray();
    console.log('Projected books:', projectedBooks);

    // Sorting by price ascending
    const sortedAsc = await books.find().sort({ price: 1 }).toArray();
    console.log('Books sorted by price ascending:', sortedAsc);

    // Sorting by price descending
    const sortedDesc = await books.find().sort({ price: -1 }).toArray();
    console.log('Books sorted by price descending:', sortedDesc);

    // Pagination: 5 books per page
    const page1 = await books.find().skip(0).limit(5).toArray();
    const page2 = await books.find().skip(5).limit(5).toArray();
    console.log('Page 1:', page1);
    console.log('Page 2:', page2);

    // ----------------------
    // Task 4: Aggregation
    // ----------------------

    // Average price by genre
    const avgPriceByGenre = await books.aggregate([
      { $group: { _id: "$genre", avgPrice: { $avg: "$price" } } }
    ]).toArray();
    console.log('Average price by genre:', avgPriceByGenre);

    // Author with most books
    const topAuthor = await books.aggregate([
      { $group: { _id: "$author", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 }
    ]).toArray();
    console.log('Author with most books:', topAuthor);

    // Books grouped by decade
    const booksByDecade = await books.aggregate([
      { $group: {
          _id: { $multiply: [ { $floor: { $divide: ["$published_year", 10] } }, 10 ] },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]).toArray();
    console.log('Books grouped by decade:', booksByDecade);

    // ----------------------
    // Task 5: Indexing
    // ----------------------

    // Single-field index
    await books.createIndex({ title: 1 });
    console.log('Created index on title');

    // Compound index
    await books.createIndex({ author: 1, published_year: -1 });
    console.log('Created compound index on author and published_year');

    // Explain query
    const explainTitle = await books.find({ title: "The Hobbit" }).explain("executionStats");
    console.log('Explain query for "The Hobbit":', explainTitle.executionStats);

  } catch (err) {
    console.error('Error:', err);
  } finally {
    await client.close();
    console.log('MongoDB connection closed');
  }
}

main().catch(console.error);
