import 'dotenv/config';
import express from "express";
//import {router} from "./routes/index.ts";
import exportImportRouter from "./routes/exportImportRoute.ts";
import timerRouter from "./routes/timerRoute.ts";


const app = express();
app.use(express.json());

//app.use('/api', router);

app.use("/api/todos", exportImportRouter);
app.use("/api/todos", timerRouter);

app.listen(3000, () => {
    console.log('Listening on port 3000');
});