import {Component, computed, inject, input, signal} from '@angular/core';
import {EventWithTeachersDto, PersonDto} from "sm-swagger-client";
import {Button} from "primeng/button";
import {DatePipe, NgClass} from "@angular/common";
import {Tag} from "primeng/tag";
import {Image} from "primeng/image";
import {EventItem} from "@/pages/common/event-item/event-item";
import {CardModule} from 'primeng/card';
import {FormsModule} from "@angular/forms";
import {SelectModule} from "primeng/select";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {Subject} from "rxjs";
import {EventDetail} from "@/pages/common/event-detail/event-detail";
import {FooterEventDetail} from "@/pages/common/footer-event-detail/footer-event-detail";
import {EventAction} from "@/pages/common/event-action";
import {Router} from "@angular/router";
import UserStateEnum = EventWithTeachersDto.UserStateEnum;

interface Teacher {
    id: number;
    name: string;
}

@Component({
    selector: 'app-event-planning',
    imports: [
        Button,
        Tag,
        NgClass,
        Image,
        DatePipe,
        EventItem,
        CardModule,
        SelectModule,
        FormsModule,
        InputFrame
    ],
    templateUrl: './event-planning.html',
    standalone: true,
    styleUrl: './event-planning.scss',
    providers: [DialogService]
})
export class EventPlanning {
    router = inject(Router);
    dialogService = inject(DialogService);

    events = input.required<Array<EventWithTeachersDto>>();
    filteredEvents = computed(() => this.selectedTeacher() === -1 ? this.events()
        : this.events().filter(event => event.teachers && event.teachers!.find(teacher => teacher.id === this.selectedTeacher())));

    teachers = computed(() => {
        const distinctTeachers: Teacher[] = [{id: -1, name: 'Tous'}];
        this.events()!.forEach(event => {
            if (event.teachers) {
                event.teachers.forEach((teacher: PersonDto) => {
                    if (!distinctTeachers.find((current: Teacher) => current.id === teacher.id)) {
                        distinctTeachers.push({id: teacher.id!, name: teacher.firstName + ' ' + teacher.lastName});
                    }
                })
            }
        });
        return distinctTeachers;
    });
    selectedTeacher = signal<number>(-1);

    onEventSelected(event: EventWithTeachersDto) {
        const eventDialogRef: DynamicDialogRef = this.dialogService.open(EventDetail, {
            header: event.name,
            data: {
                event: signal<EventWithTeachersDto>(event),
                submit: new Subject<EventAction | null>(),
                valid: signal<boolean>(true)
            },
            focusOnShow: false,
            width: '820px',
            breakpoints: {
                '576px': '500px',
                '768px': '720px'
            },
            templates: {
                // header: HeaderEvent,
                footer: FooterEventDetail
            }
        });

        eventDialogRef.onClose.subscribe((userState: UserStateEnum | undefined) => {
            if (userState) {
                console.log('Navigate, userState : ' + userState);
                this.router.navigate(['booking', event.school!.id, 'result'], {state: {userState: userState}});
            }
        });
    }
}
