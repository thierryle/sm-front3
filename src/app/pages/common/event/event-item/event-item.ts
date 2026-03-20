import {Component, computed, input, output} from '@angular/core';
import {EventWithTeachersDto} from "sm-swagger-client";
import {Tag} from "primeng/tag";
import {Button} from "primeng/button";
import {DatePipe} from "@angular/common";

@Component({
    selector: 'app-event-item',
    imports: [
        Tag,
        Button,
        DatePipe
    ],
    templateUrl: './event-item.html',
    standalone: true,
    styleUrl: './event-item.scss'
})
export class EventItem {
    event = input.required<EventWithTeachersDto>();
    displaySchool = input<boolean>(false);
    select = output();

    // place = computed(() => {
    //     let builder: string = '';
    //     if (this.displaySchool() && this.event().school) {
    //         builder = this.event().school!.name + ' - ';
    //     }
    //     if (this.event().room) {
    //         if (this.event().room!.address && this.event().room!.address!.startsWith('http')) {
    //             builder += 'Zoom';
    //         } else {
    //             builder += this.event().room!.name;
    //         }
    //     } else if (this.event()!.address) {
    //         builder += this.event()!.address;
    //     }
    //
    //     return builder;
    // });

    image = computed(() => 'data:image/png;base64,' + this.event().thumbnail!.data);

    // registeredTag = computed(() => {
    //     let builder: string = 'INSCRIT';
    //     if (this.event().nbStudentsForUser && this.event().nbStudentsForUser! > 1) {
    //         builder += ' (' + this.event().nbStudentsForUser + ')';
    //     }
    //     return builder;
    // });

    onEventSelected() {
        this.select.emit();
    }
}
