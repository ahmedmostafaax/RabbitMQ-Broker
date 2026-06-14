import express from 'express'
import bodyParser from 'body-parser'
import { Producer } from './producer.js'  // استخدم {} عشان named export

const app = express()
const port = 3000

app.use(bodyParser.json())

const producer = new Producer()

app.post('/sendLog', async (req, res) => {
    await producer.publicMessage(req.body.logType, req.body.message)
    res.send('Log sent')
})

app.get('/', (req, res) => res.send('Hello World!'))
app.listen(port, () => console.log(`Example app listening on port ${port}!`))