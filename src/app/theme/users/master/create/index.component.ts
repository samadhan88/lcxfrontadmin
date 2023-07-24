import { Component, OnInit, AfterViewInit, SimpleChanges, OnChanges } from '@angular/core';
import { MasterService } from '../../../../_api/index';
import {AbstractControl, FormBuilder, FormGroup, ValidatorFn, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {Location} from '@angular/common';
import {AuthIdentityService,HttpService} from '../../../../_services';

@Component({
  selector: 'app-user',
  templateUrl: './index.component.html',
  styleUrls: ['./index.component.css'],
  providers: [MasterService]
})
export class CreateComponent implements OnInit, AfterViewInit {

  title = 'Agent - Create';
  breadcrumb: any = [{title: 'Agent', url: '/' }, {title: 'Create', url: '/' }];

  user: any;
  frm: FormGroup;
  userError: string;
  parentUser: string;
  plError: number;
  //plError2: number;
  tmpplError: number;
  //tmpplError2: number;
  belance: number;
  def: number=0;
  tmpbelance: number;

  constructor(
      private formBuilder: FormBuilder,
      private service: MasterService,
      private http:HttpService,
      private router: Router,
      private route: ActivatedRoute,
      // tslint:disable-next-line:variable-name
      private _location: Location
  ) {
    const auth = new AuthIdentityService();

    if (auth.isLoggedIn()) {
      this.user = auth.getIdentity();
      // tslint:disable-next-line:triple-equals
      if ( this.user.role == 'M2' ) {
        this._location.back();
      }
    }
  }

  ngOnInit() {
    this.createForm();
    this.checkUserData();
  }

  ngAfterViewInit() {
  }

  validatePassword(control: AbstractControl): { [key: string]: any } | null {
    if (control.value) {
      const regex = /\d+/g;
      const onlyLetters = /[a-zA-Z]/;
      if (control.value !== '' || control.value !== undefined || control.value !== null) {
        if (!control.value.match(regex)) {
          return {passwordInvalid: true};
        }
        if (!control.value.match(onlyLetters)) {
          return {passwordInvalid: true};
        }
      }
      return null;
    }
    return null;
  }

  createForm() {
    this.frm = this.formBuilder.group({
      name: ['', [ Validators.required,
        Validators.minLength(3),
        Validators.maxLength(20),
        Validators.pattern('[a-zA-Z][a-zA-Z ]+')]],
      username: ['', [ Validators.required,
        Validators.minLength(3),
        Validators.maxLength(20)] ],
      password: ['', [Validators.required,
        Validators.minLength(6),
        Validators.maxLength(20),
        this.validatePassword
      ]],
      //pl: ['', [Validators.required]],
      //pl2: ['', [Validators.required]],
      //balance: ['', [Validators.required ,
        //Validators.min(0)]],
     //   is_comm: ['', [Validators.required]],
      //remark: [''],
    });
  }

  submitForm() {
    const data = this.getFormData();
    data.balance=0;
    data.remark=null;
    console.log('Inside submitForm value of data is:' + JSON.stringify(data));
    if (this.frm.valid) {
      var encrypted= this.http.stringEncryption(data);
   const data1= {data2:encrypted}
      this.service.create(data1).subscribe((res) => this.onSuccess(res));
    }
  }

  onSuccess(res) {
    if (res.status === 1) {
      this.frm.reset();
      this._location.back();
      // this.router.navigate(['/manage']);
    }
  }

  checkUserData() {
    this.service.checkUserData().subscribe((res) => {
      this.intCheckUser(res);
    });
  }

  intCheckUser(res) {
    if (res.status === 1) {
      this.userError = '';
      // tslint:disable-next-line:triple-equals
      if ( res.data != undefined ) {
        this.belance = this.tmpbelance = res.data.balance;
        this.plError = this.tmpplError = res.data.pl;
        //this.plError2 = this.tmpplError2 = res.data.pl;
        this.parentUser = res.data.username;
      }
    }
    if (res.status === 0) {
      // tslint:disable-next-line:triple-equals
      if (res.success != undefined) {
        this.userError = res.success.message;
      }
    }
  }

  checkProfitLoss(pl: any) {
    this.plError = this.tmpplError - Number(pl.value);
  }
  /*checkProfitLoss2(pl: any) {
    this.plError2 = this.tmpplError2 - Number(pl.value);
  }*/

  checkBalance(balance: any) {
    this.belance = this.tmpbelance - Number(balance.value);
  }

  onCancel() {
    this._location.back();
  }

  getFormData() {
    const data = this.frm.value;
    return data;
  }

  get frmName() { return this.frm.get('name'); }
  get frmUsername() { return this.frm.get('username'); }
  get frmPassword() { return this.frm.get('password'); }
  get frmProfitLoss() { return this.frm.get('pl'); }
  //get frmProfitLoss2() { return this.frm.get('is_comm'); }
  //get frmBalance() { return this.frm.get('balance'); }
  //get frmRemark() { return this.frm.get('remark'); }

}

