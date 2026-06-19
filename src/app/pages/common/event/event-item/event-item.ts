import {Component, computed, input, output} from '@angular/core';
import {EventWithTeachersDto} from "sm-swagger-client";
import {Tag} from "primeng/tag";
import {Button} from "primeng/button";
import {DatePipe} from "@angular/common";
import {EventPipe} from "@/pipes/event-pipe";

@Component({
    selector: 'app-event-item',
    imports: [
        Tag,
        Button,
        DatePipe,
        EventPipe
    ],
    templateUrl: './event-item.html',
    standalone: true,
    styleUrl: './event-item.scss'
})
export class EventItem {
    event = input.required<EventWithTeachersDto>();
    displaySchool = input<boolean>(false);
    select = output();
    image = computed(() => 'data:image/png;base64,' + this.event().thumbnail!.data);

    onEventSelected() {
        this.select.emit();
    }
}
