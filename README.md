# RabbitMQ Broker (log messaging demo)

A small Node.js project that demonstrates the producer / exchange / queue / consumer pattern used by RabbitMQ. It runs fully in memory, so you do not need a RabbitMQ server.

## What is inside

- rabbit 1/app.js: a custom in-memory MessageBroker class (built on EventEmitter and Map) with assertExchange, assertQueue, bindQueue, publish and consume. It sets up a direct exchange logExchange, a queue InfoQueue bound with routing key Info, then publishes a test log message and consumes it.
- rabbit/: an Express API (server.js) with a Producer class (producer.js) that publishes log messages to a direct exchange using @onify/fake-amqplib (a mock of amqplib). Config is in config.js.

## Tech

Node.js (ES modules), Express, body-parser, @onify/fake-amqplib, amqplib

## Run

Standalone broker demo:

    cd "rabbit 1"
    npm install
    node app.js

Log API:

    cd rabbit
    npm install
    node server.js

Send a log:

    curl -X POST http://localhost:3000/sendLog \
      -H "Content-Type: application/json" \
      -d '{"logType":"Info","message":"Hello"}'

The server runs on port 3000 and logs "Log sent" to the console.

## Notes

- Messages are not persisted and there is no real consumer on the API side. This is a learning project for the messaging flow, not a production broker.
- To use a real RabbitMQ server, replace the mock import in producer.js with amqplib and set the URL in config.js.
