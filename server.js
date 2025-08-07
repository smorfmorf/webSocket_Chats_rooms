import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
//Сервер создаёт HTTP-сервер и поверх него подключает Socket.io, чтобы обрабатывать веб-сокеты.
// SocketIO - более красивое решение сделать работу с new WebSocket
const app = express();
app.use(express.json()); //научим express читать json данные 
app.use(cors());

// Создает HTTP-сервер и присоединяем к Express, чтобы сервер обрабатывал запросы через него.
const server = http.Server(app);
//* настраиваем сервер Socket.io поверх нашего HTTP-сервера
const io = new Server(server, {
    cors: {
        origin: ['http://localhost:5173', 'https://localhost:3000'],
        methods: ['GET', 'POST'],
    },
});
const rooms = new Map();

app.get('/rooms/:id', (req, res) => {
    const { id: roomId } = req.params;

    // если комната есть вернем актуальные данные 
    const obj = rooms.has(roomId)
        ? {
            users: [...rooms.get(roomId).get('users').values()],
            messages: [...rooms.get(roomId).get('messages').values()],
        }
        : { users: [], messages: [] };
    res.json(obj);
});

app.post('/rooms', (req, res) => {
    const { roomId, userName } = req.body;

    //пользователи из комнаты будут выходить и все пользователи будут это видеть ключ, значение
    if (!rooms.has(roomId)) {
        rooms.set(roomId, new Map([['users', new Map()], ['messages', []]]));
    }

    return res.json([...rooms.keys()]);
});

//конект происходит когда клиент подкл к сокетам. (каждый клиент это сокет)
io.on('connection', (socket) => {
    console.log('socket:  клиент, подключен:', socket.id);

    //! socket.emit()-для отправки события с данными от сервера к клиенту (или наоборот), to - уточнение кому отправлять      `broadcast`
    //TODO вход в комнату и рассылка пользоваталей всем участникам, когда от клиента придет action.
    socket.on('Room:join', (data) => {
        socket.join(data.roomId); //? подкл сокет в определенную комнату (cокет запрос будет отправляться в конкретную комнату, а не во все)
        rooms.get(data.roomId).get('users').set(socket.id, data.userName); //? cохраняем пользователя в Бд
        const users = [...rooms.get(data.roomId).get('users').values()];
        //? говорим всем что вошел новый пользоваель (или через socket.broadcast.to(data.roomId))
        io.to(data.roomId).emit('Room:SET_USERS', users); //? отправляем всем кто в комнате, включая отправителя.

    });

    socket.on('ROOM:NEW_MESSAGE', ({ roomId, userName, text }) => {
        const obj = {
            userName,
            text,
        };
        rooms.get(roomId).get('messages').push(obj);
        socket.broadcast.to(roomId).emit('ROOM:NEW_MESSAGE', obj); //?отправить всем, кроме текущего клиента.
    });

    // как только пользователь вышел из комнаты
    socket.on('disconnect', () => {
        console.log('disconnect: Вышел юзеро',);
        rooms.forEach((value, roomId) => {
            if (value.get('users').delete(socket.id)) {
                const users = [...value.get('users').values()]; //? получили все пользователей в комнате

                socket.broadcast.to(roomId).emit('Room:SET_USERS', users);
            }
        });
    });
});

const PORT = 4444;
server.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});

// Теперь к этому серверу можно сделать подключение Cокетов
// У каждого пользователя будет своя сокет переменная (отдельная сущность) и в ней хранится информация о user и каждому задается уникальный id.
// web-приложение, сокет настраивается и запускаем сервер
