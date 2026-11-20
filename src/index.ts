import 'dotenv/config';
import express from "express";
import {router} from "./routes/index.ts";


const app = express();
app.use(express.json());

app.use('/api', router);


app.listen(3000, () => {
    console.log('Listening on port 3000');
});