import {Component, inject, input, OnInit} from '@angular/core';
import {Router} from "@angular/router";
import {
    CartDto,
    DanceClassAndPriceDto,
    DanceClassWithTeachersDto, PersonControllerService,
    PersonDto,
    SchoolControllerService,
    SchoolWithPricesAndClosedDatesDto,
    SessionIdDto,
    StripeControllerService
} from "sm-swagger-client";
import {UserPrincipal} from "@/security/user-principal";
import {Card} from "primeng/card";
import {FormGroup, FormsModule, ReactiveFormsModule} from "@angular/forms";
import {Button} from "primeng/button";
import {DanceClass2Pipe} from "@/pipes/dance-class2-pipe";
import {CodeLabel, genders, STRUCTURE_PATH, TabInfo} from "@/services/referentiel-service";
import {Tab, TabList, TabPanel, TabPanels, Tabs} from "primeng/tabs";
import {ChildFormService} from "@/pages/service/child-form-service";
import {DatePicker} from "primeng/datepicker";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {InputText} from "primeng/inputtext";
import {Select} from "primeng/select";
import {RadioButton} from "primeng/radiobutton";

@Component({
    selector: 'app-summary',
    imports: [
        Card,
        DanceClass2Pipe,
        FormsModule,
        ReactiveFormsModule,
        Button,
        Tab,
        TabList,
        TabPanel,
        TabPanels,
        Tabs,
        DatePicker,
        InputFrame,
        InputText,
        Select,
        RadioButton
    ],
    templateUrl: './summary.html',
    styleUrl: './summary.scss',
    standalone: true
})
export class Summary implements OnInit {
    private router = inject(Router);
    private schoolControllerService = inject(SchoolControllerService);
    private stripeControllerService = inject(StripeControllerService);
    private personControllerService = inject(PersonControllerService);
    private childFormService = inject(ChildFormService);

    // Resolvers
    user = input.required<UserPrincipal | null>();
    school = input.required<SchoolWithPricesAndClosedDatesDto>();
    children = input.required<Array<PersonDto>>();

    // Paramètres state
    danceClasses: Array<DanceClassWithTeachersDto> = this.router.currentNavigation()?.extras?.state?.['danceClassesList'];
    forChild: boolean = this.router.currentNavigation()?.extras?.state?.['forChild'];

    danceClassesAndPrices?: Array<DanceClassAndPriceDto>;
    total?: number;
    administrationFee?: number;

    tabsInfos: TabInfo[] = [];
    tabIndex: string = '0';
    form?: FormGroup;
    submitted: boolean = false;
    selectedChild?: PersonDto;
    readonly genders: CodeLabel[] = genders;
    targetId?: number;

    ngOnInit(): void {
        if (this.forChild) {
            if (this.children().length > 0) {
                this.tabsInfos.push({
                    code: 'EXISTING',
                    title: 'Enfants déjà enregistrés',
                    index: 0
                });
            }
            this.tabsInfos.push({
                code: 'NEW',
                title: 'Nouvel enfant',
                index: this.tabsInfos.length
            });
            this.form = this.childFormService.new();
        } else {
            this.getPrices(this.user()!.id!);
        }
    }

    validate() {
        const cartDto: CartDto = {
            school: {
                id: this.school()!.id,
                name: this.school()!.name!
            },
            type: 'REGISTRATION',
            subscriptionType: 'ANNUAL',
            cartItems: this.danceClassesAndPrices!.map(danceClassAndPrice => ({
                objectId: danceClassAndPrice.danceClass!.id,
                quantity: 1
            })),
            successUrl: `/${STRUCTURE_PATH}/${this.school()!.id}/result/{CART_ID}/{SESSION_ID}`,
            cancelUrl: `/${STRUCTURE_PATH}/${this.school()!.id}`,
            target: {
                id: this.targetId ?? this.user()!.id!
            }
        };
        this.stripeControllerService.createSession(cartDto).subscribe((sessionIdDto: SessionIdDto) => {
            window.location.href = sessionIdDto.url!;
        });
    }

    validateSelectedChild() {
        this.getPrices(this.selectedChild!.id!);
        this.targetId = this.selectedChild!.id!;
    }

    validateNewChild() {
        this.submitted = true;
        const child: PersonDto = this.childFormService.toBean(this.form!);
        this.personControllerService.createChild(child).subscribe((result: PersonDto) => {
            this.getPrices(result.id!);
            this.targetId = result.id;
            this.submitted = false;
        });
    }

    isInvalid(form: FormGroup, controlName: string): boolean {
        const control = form.get(controlName);
        if (!control) {
            return false;
        }
        return control.invalid && (control.touched || this.submitted);
    }

    private getPrices(userId: number) {
        this.schoolControllerService.getPricesForStudent(userId, this.school().id!, this.danceClasses.map(danceClass => danceClass.id!)).subscribe((result: Array<DanceClassAndPriceDto>) => {
            this.danceClassesAndPrices = result;
            this.total = result.map(danceClassAndPrice => danceClassAndPrice.price!.value!)
                .reduce((previous, current) => previous! + current, 0);

            // Frais d'inscription
            if (result.length > 0 && result[0].rank === 1 && this.school().administrationFee && this.school().administrationFee! > 0) {
                this.administrationFee = this.school().administrationFee;
                this.total += this.school().administrationFee!;
            }
        });
    }
}
