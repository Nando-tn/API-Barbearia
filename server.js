// Importa o framework e instancia
import Fastify from 'fastify';
import { neon } from "@neondatabase/serverless";
const sql = neon('postgresql://neondb_owner:npg_O1mnjzQEW2BI@ep-nameless-cell-a8369guy-pooler.eastus2.azure.neon.tech/neondb?sslmode=require&channel_binding=require')
const fastify = Fastify({
  logger: true
});





fastify.get('/',async(req,reply)=>{
  return('servidor online')
})


// ===============================
// ROTAS DE USUÁRIOS
// ===============================

// POST /usuarios — cadastrar cliente
fastify.post('/usuarios', async (req, reply) => {
  const { name, email, senha } = req.body;

  if (!name || !email || !senha) {
    return reply.code(400).send({
      sucesso: false,
      mensagem: 'Nome, email e senha são obrigatórios!'
    });
  }


const novoUsuario = await sql`
        INSERT INTO usuario (name, email ,senha)
        VALUES (${name},${email},${senha});`
  

  return reply.code(201).send({
    sucesso: true,
    mensagem: 'Usuário cadastrado com sucesso!'
  });
});

// GET /usuarios — listar usuários


fastify.get('/usuarios', async () => {
const usuarios= await sql`SELECT * FROM usuario`
return usuarios
});

// POST /login — login do cliente
fastify.post('/login', async (req, reply) => {
  const { email, senha } = req.body;

const usuario = await sql`SELECT * FROM usuario WHERE email = ${email} AND senha = ${senha}`;

  if (!usuario[0]) {
    return reply.code(401).send({
      sucesso: false,
      mensagem: 'Email ou senha inválidos!'
    });
  }

  return reply.send({
    sucesso: true,
    mensagem: 'Login realizado com sucesso!',
    usuario: {
      id: usuario[0].id,
      nome: usuario[0].nome,
      email: usuario[0].email
    }
  });
});

// ===============================
// ROTAS DE SERVIÇOS
// ===============================
fastify.get('/servicos', async () => {
  const servicos= await sql`SELECT * FROM servicos`
return servicos
});

fastify.post('/servicos', async (req, reply) => {
  const { nome, } = req.body;

  if (!nome ) {
    return reply.code(400).send({
      sucesso: false,
      mensagem: 'Nome do serviço é obrigatório!'
    });
  }


const novoServico = await sql`
        INSERT INTO servicos (nome)
        VALUES (${nome});`
  

  return reply.code(201).send({
    sucesso: true,
    mensagem: 'Serviço  cadastrado com sucesso!'
  });
});


// ===============================
// ROTAS DE AGENDAMENTOS
// ===============================

// GET /agendamentos — listar todos
fastify.get('/agendamentos', async () => {
  const agendamentos= await sql`SELECT * FROM agendamentos`
return agendamentos
});

// POST /agendamentos — criar novo agendamento
fastify.post('/agendamentos',async (req, reply) => {
  const { nome, email, data, horario, servico } = req.body;

  if (!nome || !email || !data || !horario || !servico) {
    return reply.code(400).send({
      erro: 'Todos os campos são obrigatórios: nome, email, data, horario, servico'
    });
  }

  const novoAgendamentos = await sql`
        INSERT INTO agendamentos (nome, email ,data ,horario,servico)
        VALUES (${nome},${email},${data},${horario},${servico});`

  return reply.code(201).send({
    mensagem: 'Agendamento criado com sucesso!',
    
  });
});

// DELETE /agendamentos/:id — cancelar agendamento
fastify.delete('/agendamentos/:id',async (req, reply) => {
  const { id } = req.params;
   const agendamento = await sql`SELECT * FROM agendamentos WHERE id = ${id}`

  if (!agendamento[0]) {
    return reply.code(404).send({ erro: "Agendamento não encontrado!" });
  }

  await sql`DELETE FROM agendamentos WHERE id = ${id}`;

  return reply.send({ mensagem: `Agendamento  removido com sucesso!` });
});

// ===============================
// ROTAS DE PRODUTOS
// ===============================

// GET /produtos — listar produtos
fastify.get('/produtos', async () => {
   const produtos= await sql`SELECT * FROM produtos`
return produtos
});

// POST /produtos — cadastrar novo produto
fastify.post('/produtos',async (req, reply) => {
  const { nome, preco } = req.body;

  if (!nome || !preco) {
    return reply.code(400).send({
      erro: 'Os campos são obrigatórios: nome, preco'
    });
  }

  const novoProdutos = await sql`
        INSERT INTO produtos (nome, preco)
        VALUES (${nome},${preco});`

  return reply.code(201).send({
    mensagem: 'Produto cadastrado com sucesso!',
    
  });
});

// PUT /produtos/:id — atualizar produto
fastify.put('/produtos/:id',async (req, reply) => {
  const { id } = req.params;
  const { nome, preco } = req.body;
 const produtos= await sql`SELECT * FROM produtos WHERE id = ${id}`

  if (!produtos) {
    return reply.code(404).send({ erro: "Produto não encontrado!" });
  }

  if (nome) produtos.nome = nome;
  if (preco) produtos.preco = preco;

  await sql`
    UPDATE produtos
    SET nome = ${produtos.nome}, preco = ${produtos.preco}
    WHERE id=${id};`;
  
return reply.send({
    mensagem: 'Produto atualizado com sucesso!',
  
  });
});

// DELETE /produtos/:id — excluir produto
fastify.delete('/produtos/:id',async (req, reply) => {
  const { id } = req.params;
   const produtos= await sql`SELECT * FROM produtos WHERE id = ${id}`

  if (!produtos[0]) {
    return reply.code(404).send({ erro: "Produto não encontrado!" });
  }

await sql`DELETE FROM produtos WHERE id = ${id}`;

  return reply.send({ mensagem: `Produto  removido com sucesso!` });
});

// ===============================
// ROTAS DE CONTATO
// ===============================

// POST /contato — enviar mensagem
fastify.post('/contatos',async (req, reply) => {
  const { nome, email, mensagem } = req.body;

  if (!nome || !email || !mensagem) {
    return reply.code(400).send({
      sucesso: false,
      mensagem: "Nome, email e mensagem são obrigatórios!"
    });
  }

  const novoContatos = await sql`
        INSERT INTO contatos (nome,email,mensagem)
        VALUES (${nome},${email},${mensagem});`

  return reply.code(201).send({
    sucesso: true,
    mensagem: "Mensagem de contato enviada com sucesso!",
    
  });
});

// GET /contato — admin visualiza mensagens
fastify.get('/contatos', async () => {
   const contatos= await sql`SELECT * FROM contatos`
  return contatos;
});

// ===============================
// INICIAR SERVIDOR
// ===============================
const start = async () => {
  try {
    await fastify.listen({ port: 3000 , host:'0.0.0.0' });
    console.log(" Servidor rodando em http://localhost:3000");
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
}
};

start()