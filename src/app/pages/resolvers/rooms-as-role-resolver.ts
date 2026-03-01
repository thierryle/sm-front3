import {ResolveFn} from '@angular/router';
import {RoomControllerService, RoomDto} from "sm-swagger-client";
import {inject} from "@angular/core";

export const roomsAsRoleResolver: ResolveFn<Array<RoomDto>> = (route, state) => {
    const roomControllerService: RoomControllerService = inject(RoomControllerService);
    return roomControllerService.findRoomsAsRole(route.data['role']);
};
