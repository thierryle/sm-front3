import {Component, computed, input} from '@angular/core';
import {DanceClassWithTeachersDto} from "sm-swagger-client";
import {LocalTime} from "@/pages/common/local-time";

@Component({
    selector: 'app-dance-class-item',
    imports: [],
    templateUrl: './dance-class-item.html',
    standalone: true,
    styleUrl: './dance-class-item.scss'
})
export class DanceClassItem {
    danceClass = input.required<DanceClassWithTeachersDto>();

    startTime = computed(() => new LocalTime(this.danceClass().startTime!));
    endTime = computed(() => (new LocalTime(this.danceClass().startTime!)).addMinutes(this.danceClass().duration!));
}
