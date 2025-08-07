import React, { FormEvent, MouseEvent } from "react";
import axios from "axios";
import { ILogin } from "./App";

interface Props {
   onLogin: (obj: ILogin) => void;
}

const JoinBlock: React.FC<Props> = ({ onLogin }) => {
   const [roomId, setRoomId] = React.useState<string>("");
   const [userName, setUserName] = React.useState<string>("");
   const [isLoading, setLoading] = React.useState<boolean>(false);

   async function onSumbit(event: FormEvent<HTMLFormElement>) {
      event.preventDefault();

      try {
         if (!roomId || !userName) {
            return alert("Ошибка данных");
         }

         const obj = {
            roomId,
            userName,
         };

         setLoading(true);

         await axios.post("/rooms", obj);

         onLogin(obj);
      } catch (err) {
         console.log("Ошибка запроса");
      }
   }

   return (
      <div className="w-[300px] mx-auto">
         <form onSubmit={onSumbit}>
            <input
               value={roomId}
               onChange={(event) => setRoomId(event.target.value)}
               placeholder="Room ID"
               className="outline-none border border-slate-300 rounded-xl p-2 mb-2 w-[200px]"
            />
            <input
               value={userName}
               onChange={(event) => setUserName(event.target.value)}
               placeholder="Ваше имя"
               className="outline-none border border-slate-300 rounded-xl p-2 w-[200px]"
            />
            <button
               disabled={isLoading}
               className="mt-4 w-[200px] bg-green-300 rounded-xl p-2 hover:bg-green-400 transition disabled:bg-red-500">
               {isLoading ? "Вход... " : "Подключиться"}
            </button>
         </form>
      </div>
   );
};

export default JoinBlock;
