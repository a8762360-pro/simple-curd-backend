const express = require('express');
require('dotenv').config()
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const app = express();
const port = process.env.PORT || 3000;
// console.log(process.env)
// middleware
// middleware
app.use(cors());
app.use(express.json());

// simpleDeals
// nlGtxaPShCEr4Yrn
const uri = `mongodb://${process.env.DB_USER}:${process.env.DB_PASS}@ac-tnfghrx-shard-00-00.i4vs1nh.mongodb.net:27017,ac-tnfghrx-shard-00-01.i4vs1nh.mongodb.net:27017,ac-tnfghrx-shard-00-02.i4vs1nh.mongodb.net:27017/?ssl=true&replicaSet=atlas-pgcyip-shard-0&authSource=admin&appName=Cluster0`;

const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        await client.connect();

        const db = client.db('smart_db');
        const productCollection = db.collection('products');
        const bidsCollections = db.collection('bids');
        const userCollection = db.collection('users');

        app.post('/users', async (req, res) => {
            const newuser = req.body;

            const email = newuser.email;
            const query = { email: email }
            const existingUser = await userCollection.findOne(query);
            if (existingUser) {
                res.send({ massege: 'user already exist, do not need insert again' });
            }
            else {
                const result = await userCollection.insertOne(newuser);
                res.send(result)
            }

        })

        // inser data on the db
        // inser data on the db
        app.post('/products', async (req, res) => {
            const neProduct = req.body;
            const result = await productCollection.insertOne(neProduct)
            res.send(result)
        })

        // get all data
        // get all data
        app.get('/products', async (req, res) => {
            const projectField = { price_min: 1, price_max: 1, email: 1 };

            // const cursor = productCollection.find().sort({price_min : -1})
            // .limit(6).project(projectField);
            console.log(req.query.email);
            const email = req.query.email;
            const query = {};
            if (email) {
                query.email = email;
            }


            const cursor = productCollection.find(query);
            const result = await cursor.toArray();
            res.send(result);
        })

        // get products
        // get products
        app.get('/latest-products', async (req, res) => {
            const cursor = productCollection.find().sort({ cocreated_atnst: 1 }).limit(6)
            const result = await cursor.toArray();
            res.send(result)
        })

        // get a data
        // get a data
        app.get('/products/:id', async (req, res) => {
            console.log("Route hit");
            console.log("ID:", req.params.id);

            const result = await productCollection.findOne({ _id: req.params.id });
            console.log(result);
            res.send(result);
        });

        // update data on the db
        // update data on the db
        app.patch('/products/:id', async (req, res) => {
            const id = req.params.id;
            const updatedProduct = req.body;
            const query = { _id: new ObjectId(id) };
            const update = {
                $set: {
                    name: updatedProduct.name,
                    price: updatedProduct.price
                }
            };
            const result = await productCollection.updateOne(query, update);
            res.send(result)
        })


        // delete data on the db
        // delete data on the db
        app.delete('/products/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await productCollection.deleteOne(query);
            res.send(result);
        })


        // bids collections
        // bids collections
        app.get('/bids', async (req, res) => {
            const email = req.query.email;
            const query = {};
            if (email) {
                query.buyer_email = email;
            }
            const cursor = bidsCollections.find(query);
            const result = await cursor.toArray();
            res.send(result)
        })

        // bids post
        // bids post
        app.post('/bids', async (req, res) => {
            const newBid = req.body;
            const result = await bidsCollections.insertOne(newBid);
            res.send(result)
        })

        // get a fixt bids
        // get a fixt bids
        app.get('/products/bids/:productId', async (req, res) => {
            const productId = req.params.productId;
            const query = { product: productId };
            const cursor = bidsCollections.find(query).sort({ bid_price: -1 });
            const result = await cursor.toArray();
            res.send(result)
        })

        // get all bids
        // get all bids
        app.get('/bids', async(req, res) => {
            const query = {};
            if(query.email){
                query.buyer_email  = email;
            }
            
            const cursor = bidsCollections.find(query);
            const result = await cursor.toArray();
            res.send(result)
        })

        // bids data delete
        // bids data delete
        app.delete('/bids/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await bidsCollections.deleteOne(query);
            res.send(result)
        })

        await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);

app.get('/', (req, res) => {
    res.send('Hello World!')
})

app.listen(port, () => {
    console.log(`smart server is running on port ${port}`)
})

// client.connect()
//     .then(() => {
//         app.listen(port, () => {
//             console.log(`smart server is running on port ${port}`)
//         })
//     })
//     .catch(console.dir)