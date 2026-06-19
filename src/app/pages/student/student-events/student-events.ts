import {Component, inject} from '@angular/core';
import {EventPlanning} from "@/pages/common/event/event-planning/event-planning";
import {ActivatedRoute} from "@angular/router";
import {EventWithTeachersDto} from "sm-swagger-client";
import {SecurityService} from "@/security/security-service";
import {UserPrincipal} from "@/security/user-principal";
import {Card} from "primeng/card";
import {ConfirmDialog} from "primeng/confirmdialog";
import {Toast} from "primeng/toast";
import {EventControllerService} from "../../../../../projects/sm-swagger-client/src";

@Component({
    selector: 'app-student-events',
    imports: [
        EventPlanning,
        Card
    ],
    templateUrl: './student-events.html',
    styleUrl: './student-events.scss',
    standalone: true
})
export class StudentEvents {
    route = inject(ActivatedRoute);
    securityService = inject(SecurityService);
    eventControllerService = inject(EventControllerService);

    objects: Array<EventWithTeachersDto> = this.route.snapshot.data['objects'];
    user: UserPrincipal | null = this.securityService.getStoredUser();

    refresh() {
        this.eventControllerService.findFutureEvents().subscribe((result: Array<EventWithTeachersDto>)=> {
           this.objects = result;
        });
    }
}
