import express from 'express';
import { Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';

const app = express();

app.use(express.json());

const connection = new IORedis({ maxRetriesPerRequest: null });

const myQueue = new Queue('my-queue', { connection });

myQueue.add("job1", {job1: 'Esse é o job1'});
myQueue.add("job2", {job2: 'Esse é o job2'});
myQueue.add("job-arriascado", {dado: 'importante'}, {
    attempts: 3, // se falhar, o BullMq vai tentar executar até 3 vezes
    backoff: {
        type: 'exponential', // tempo entre tentativas cresce exponencialmente
        delay: 1000 // começa em 1 seg, depois 2seg, 4seg ...
    }
})

const worker = new Worker("my-queue", async (job) => {
    console.log("worker do job iniciado: ", job.data);
    await new Promise(resolve => setTimeout(resolve, 5000)); 
    // throw new Error() // Para forçar o erro
}, 
{
    connection, 
    // concurrency: 5 // Processa até 5 jobs paralelamente
});


worker.on('completed', (job) => {
    console.log(`job finalizado com sucesso!:  ${job.id}`)
})

worker.on('failed', (job, error) => {
     console.error(`job finalizado com erro!: ${job.id}, ${error} `)
})


app.listen(3005, () => {
    console.log('Servidor rodando em http://localhost:3005');
});