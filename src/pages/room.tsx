import { Navigate, useParams } from "react-router-dom"

type RoomParams = {
    roomId: string // typagem para os params como exemplo: params.roomId
}

export function Room() {

    const params = useParams<RoomParams>()

    if (!params.roomId) {
        return <Navigate replace to="/"/>
    }
    
    return <div>Room Details {JSON.stringify(params)}</div>
}