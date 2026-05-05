const express = require('express');
const req = require('express/lib/request');
const mysql = require('mysql2/promise');
const app = express();

app.use(express.json());

// Confeguração da conexão
const dbConfig = {
    host: 'localhost',
    port: 3306,
    user: 'root',
    /*password: 'root',*/
    database: 'sistema_pessoal'
};

// Função de Validação
function validarCPF(cpf){
    cpf = cpf.replace(/[^\d]+/g,'');
    if (cpf.length !== 11 || !! cpf.match(/(\d)\1{10}/)) return false;
    let soma = 0, resto;
    for (let i = 1; i <= 9; i++) soma += parseInt (cpf.substring(i - 1, i)) * (11 - i);
    resto = (soma * 10) % 11;
    if ((resto == 10) || (resto == 11)) resto = 0;
    if (resto !== parseInt(cpf.substring(9,10))) return false;
    soma = 0;
    for (let i = 1; i <= 10; i++) soma += parseInt (cpf.substring(i - 1, i)) * (12 - i);
    resto = (soma * 10) % 11;
    if ((resto == 10) || (resto == 11)) resto = 0;
    if (resto !== parseInt(cpf.substring(10,11))) return false;
    return true;
}

function validarIdade(dataNasc) {
    const nascimento = new Date(dataNasc);
    const hoje = new Date();
    const limite = new Date();
    limite.setFullYear(hoje.getFullYear() -200)

    return nascimento > limite && nascimento <= hoje;
}

//POST - Criar Pessoa
app.post('/pessoas', async (req, res) => {
    const { nome, cpf, data_nascimento } = req.body;

    if (!validarCPF(cpf)) return res.status(400).json({ erro: "CPF inválido"});
    if (!validarIdade(data_nascimento)) return res.status(400).json(
        { erro: "Data de nascimento inválida ou idade superior a 200 anos" }
    );

    try {
        const connection = await mysql.createConnection(dbConfig);
        const [result] = await connection.execute(
            'INSERT INTO pessoal (nome, cpf, data_nascimento) VALUES (?, ?, ?)',
            [nome, cpf, data_nascimento]
        );
        await connection.end();
        res.status(201).json({ id: result.insertId, nome, cpf });
    } catch (err) {
        console.error("ERRO NO SERVIDOR:", err);
        res.status(500).json({ erro: err.message });
    }
})

app.listen(3000, () => console.log('servidor rodando na porta 3000'))

/* GET - Listar Todas
app.get('/pessoas', async (req, res) => {

})*/













/*app.get('/', (req, res) => {
    res.send('Hello World');
});

app.get('/pessoas', (req, res) => {
    res.send('aqui é a rota de pessoas');
});

let arrCarros = [
    {
        id:1,
        nome: 'Fusca',
        marca: 'Volkswagen'
    },
    {
        id:2,
        nome: 'Gol',
        marca: 'Volkswagen'
    },
    {
        id:3,
        nome: 'Palio',
        marca: 'Fiat'
    }
];

app.get('/carros/:id', (req, res) => {
    const carId = req.params.id;
    const car = arrCarros.find(car => car.id === parseInt(carId));
    if (car) {
        console.log(car);
        res.send(car);
    } else {
        res.send(`Não existe carro com esse ID ${carId}`);
    }
});

app.delete('/carros/delete/:id', (req, res) => {
    constcarId = req.params.id;
    arrCarros = arrCarros.filter(car => car.id !== parseInt(carId));
    res.send(`Carro ${carId} excluído com sucesso`);
    console.log(arrCarros);
});

app.listen(3000);
console.log('Servidor iniciando na porta 3000');*/