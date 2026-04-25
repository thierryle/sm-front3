import {ActionEnum} from "@/services/referentiel-service";
import {CartDto, EventWithTeachersDto} from "sm-swagger-client";
import UserStateEnum = EventWithTeachersDto.UserStateEnum;
import {EventIdAndNbStudentsDto} from "../../../../projects/sm-swagger-client/src";

export class EventAction {
    action: ActionEnum;
    nbStudents: number | undefined;
    optionId: number | undefined;

    userState: UserStateEnum | undefined;
    cart: CartDto | undefined;
    event: EventIdAndNbStudentsDto | undefined;

    constructor(action: ActionEnum, nbStudents?: number, optionId?: number) {
        this.action = action;
        this.nbStudents = nbStudents;
        this.optionId = optionId;
    }
}
