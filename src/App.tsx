import React from "react";
import JoinBlock from "./JoinBlock";
// Каждая перезагрузка/открытие страницы - отдельное сокет подключение
// (При импорте socket у нас 1 подключение в одном файле)
import socket from "./socket";
import { Chat } from "./Chat";
import axios from "axios";

export interface ILogin {
   roomId: string;
   userName: string;
}

function App() {
   //* если авторизовались успешно то нужно отправить запрос на сокет

   function reducer(state: any, action: any) {
      switch (action.type) {
         case "JOINED":
            return {
               ...state,
               join: true,
               userName: action.payload.userName,
               roomId: action.payload.roomId,
            };
         case "SET_USERS":
            return {
               ...state,
               users: action.payload,
            };
         case "SET_MESSAGES":
            return {
               ...state,
               messges: action.payload,
            };

         case "NEW_MESSAGE":
            return {
               ...state,
               messages: [...state.messages, action.payload],
            };
         default:
            return state;
      }
   }

   const [state, dispatch] = React.useReducer(reducer, {
      join: false,
      roomId: null,
      userName: null,
      users: [],
      messages: [],
   });
   console.log("state: ", state);

   async function onLogin(obj: ILogin) {
      console.log("obj: ", obj);
      // dispatch - передает какие-то данные в Reducer (через action), payload - данные, которые передаются в Reducer
      dispatch({
         type: "JOINED",
         payload: obj,
      });

      // отправляем запрос на подкл к сокет комнате
      socket.emit("Room:join", obj);
      const { data } = await axios.get(`/rooms/${obj.roomId}`);
      console.log("data: ", data);
      setUsers(data.users);
   }

   function setUsers(users: any) {
      dispatch({
         type: "SET_USERS",
         payload: users,
      });
   }

   //! функция выполняется и для сокетов и для клиенской части
   const addMessage = (message: any) => {
      dispatch({
         type: "NEW_MESSAGE",
         payload: message,
      });
   };

   // подписывается на события WebSocket-сервера, типо addEventListener
   React.useEffect(() => {
      socket.on("Room:SET_USERS", setUsers);
      socket.on("ROOM:NEW_MESSAGE", addMessage);
   }, []);

   return (
      <div className="flex flex-col justify-center mx-auto my-24 ">
         {!state.join ? (
            <JoinBlock onLogin={onLogin} />
         ) : (
            <Chat {...state} onAddMessage={addMessage} />
         )}
      </div>
   );
}

export default App;

// я подключился отправил сокет запрос в onLogin, далее сервак в комнату 1 и 2 отправляет сокет запросы строка 73 в server
//1 пользователь получает GET запрос, а если зайдет еще 1 пользователь тогда срабатывает Сокет Запрос Room:SET_USERS
