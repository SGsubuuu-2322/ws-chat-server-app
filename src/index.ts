import { WebSocketServer, WebSocket } from 'ws';

const wss = new WebSocketServer({ port: 8080 });

interface User {
    socket: WebSocket;
    roomId: string;
}

let allSockets: User[] = []

wss.on('connection', function connection(socket : WebSocket) {
    socket.on('error', console.error);

    console.log(`A new user has connected: ${socket}`);

    socket.on('message', function message(data) {
        const message = JSON.parse(data.toString());
        if(message.type === 'join'){
            const user: User = {
                socket,
                roomId: message?.payload?.roomId
            }
            allSockets.push(user);
            socket.send(JSON.stringify({
                type: "info",
                message: `You have joined room ${message?.payload?.roomId}`
            }));
        }else if(message.type == 'chat'){
            const presentUser = allSockets.find(user => user.socket == socket);
            if(presentUser){
                const sameRoomIdUsers = allSockets.filter(user => user.roomId === presentUser.roomId);
                sameRoomIdUsers.forEach(user => {
                    user.socket.send(JSON.stringify({
                        type: "chat",
                        payload: {
                            message: message?.payload?.message,
                        }
                    }));
                })
            }
        }
        console.log('Received message type:', message?.type);
    });

    socket.send(JSON.stringify({
        type: "info",
        message: "Welcome to the WebSocket Chat Server!"
    }));

    socket.on('close', ()=>{
        allSockets = allSockets.filter(user => user.socket !== socket);
        console.log('A user has disconnected');
    })

});