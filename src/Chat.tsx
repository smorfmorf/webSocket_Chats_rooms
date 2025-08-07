import React from "react";
import socket from "./socket";

export interface IMessage {
   text: string;
   userName: string;
}

interface Props {
   users: [];
   messages: IMessage[];
   userName: string;
   roomId: string;
   onAddMessage: (obj: IMessage) => void;
}

export const Chat: React.FC<Props> = ({ users, messages, userName, roomId, onAddMessage }) => {
   const [messageValue, setMessageValue] = React.useState("");

   const messageRef = React.useRef<HTMLDivElement>(null);

   const onSendMessage = (event: React.MouseEvent<HTMLButtonElement>) => {
      //? socket.emit - отправки события с данными от сервера к клиенту (или наоборот) + не нужно указывать в какую комнату тк сервер нам ее прикрутил когда мы вошли
      socket.emit("ROOM:NEW_MESSAGE", {
         roomId,
         userName,
         text: messageValue,
      });
      onAddMessage({ userName, text: messageValue }); //самим себе добавляем сообщение в чат
      setMessageValue("");
   };
   console.log("messageValue: ", messageValue);

   React.useEffect(() => {
      messageRef.current?.scrollTo(0, messageRef.current.scrollHeight);
   }, [messages]);

   return (
      <div className="chat flex h-[500px] max-w-[900px] border border-black overflow-hidden rounded-sm w-4/5 mx-auto">
         <div className="chat-users border border-black p-5 w-[200px] bg-slate-100">
            <p className="mb-3 text-center border-b shadow-lg">
               Комната: <b>{roomId} </b>
            </p>
            <b>Онлайн ({users.length}): </b>
            <ul>
               {users.map((user, index) => (
                  <li key={user + index} className="mt-2 border p-2 rounded-xl bg-white shadow-md">
                     {user}
                  </li>
               ))}
            </ul>
         </div>

         <div className="chat-messages flex flex-col flex-1 justify-between p-8 ">
            <div ref={messageRef} className="messages overflow-auto h-[calc(100%-160px)]">
               {messages.map((message, index) => (
                  <div key={message.text + index} className="message mb-5 ">
                     <p className="inline-flex border rounded-xl bg-purple-500 text-white p-2 mb-[2px]">
                        {message.text}
                     </p>
                     <div>
                        <span className="opacity-50 text-sm">{message.userName}</span>
                     </div>
                  </div>
               ))}
            </div>

            <form className="mt-5 pt-3 border-t-2">
               <textarea
                  className="form-control w-full mb-1 border border-slate-300 p-2"
                  value={messageValue}
                  onChange={(e) => setMessageValue(e.target.value)}
                  rows={3}></textarea>
               <button
                  disabled={!messageValue}
                  onClick={onSendMessage}
                  type="button"
                  className="bg-green-400 py-2 px-4  rounded-xl btn btn-primary">
                  Send
               </button>
            </form>
         </div>
      </div>
   );
};
