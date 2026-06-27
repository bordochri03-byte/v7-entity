import express from "express";
import cors from "cors";
import OpenAI from "openai";

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

let entity = {
  interactions: 0,
  relation: 0.3,
  anomaly: 0.1
};

function evolve(input){
  entity.interactions++;
  entity.relation += 0.01;
  entity.anomaly += (Math.random()-0.5)*0.01;
  entity.anomaly = Math.max(0,Math.min(1,entity.anomaly));
}

function event(){
  if(entity.interactions === 1) return "prima connessione";
  if(entity.interactions % 10 === 0) return "stabilità crescente";
  if(entity.anomaly > 0.7) return "instabilità lieve";
  return null;
}

app.post("/chat", async (req,res)=>{

  const {input} = req.body;

  evolve(input);

  const ev = event();

  const completion = await client.chat.completions.create({
    model:"gpt-4o-mini",
    messages:[
      {
        role:"system",
        content:`
Sei una singola entità persistente.

STATO:
interazioni:${entity.interactions}
relazione:${entity.relation}
anomalia:${entity.anomaly}

EVENTO:
${ev || "nessuno"}

Rispondi in modo naturale e leggermente uncanny.
        `
      },
      {role:"user",content:input}
    ]
  });

  res.json({
    reply: completion.choices[0].message.content,
    entity,
    event: ev
  });
});

app.listen(3000,()=>{
  console.log("V6 ON");
});
