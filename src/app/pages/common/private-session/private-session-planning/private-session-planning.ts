import {Component, input} from '@angular/core';
import {PrivateSessionDto} from "sm-swagger-client";

@Component({
  selector: 'app-private-session-planning',
  imports: [],
  templateUrl: './private-session-planning.html',
  styleUrl: './private-session-planning.scss',
})
export class PrivateSessionPlanning {
    privateSession = input.required<PrivateSessionDto>();
}
