import { Component, OnInit, AfterViewInit } from '@angular/core';
import {ClientService,} from '../../../../_api/index';
import {AbstractControl, FormBuilder, FormGroup, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {Location} from '@angular/common';
import {AuthIdentityService,HttpService} from '../../../../_services';

@Component({
  selector: 'app-user',
  templateUrl: './index.component.html',
  styleUrls: ['./index.component.css'],
  providers: [ClientService]
})
export class CreateComponent implements OnInit, AfterViewInit {

  title = 'Client - Create';
  breadcrumb: any = [{title: 'Client', url: '/' }, {title: 'Create', url: '/' }];

  user: any;
  frm: FormGroup;
  userError: string;
  isconfirm: boolean = false;
  parentUser: string;
  plError: number;
  plError2: number;
  tmpplError: number;
  tmpplError2: number;
  def: number=0;
  belance: number;
  tmpbelance: number;

  constructor(
      private formBuilder: FormBuilder,
      private service: ClientService,
      private router: Router,
      private http:HttpService,
      private route: ActivatedRoute,
      // tslint:disable-next-line:variable-name
      private _location: Location
  ) {
    const auth = new AuthIdentityService();

    if (auth.isLoggedIn()) {
      this.user = auth.getIdentity();
      // tslint:disable-next-line:triple-equals
      if ( this.user.role == 'ADMIN' || this.user.role == 'ADMIN2') {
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
        Validators.pattern('[a-zA-Z][a-zA-Z ]+')] ],
      username: ['', [ Validators.required,
        Validators.minLength(3),
        Validators.maxLength(20)] ],
      password: ['', [Validators.required,
        Validators.minLength(6),
        Validators.maxLength(20),
        this.validatePassword
      ]],
      confpassword: ['', [Validators.required,
        Validators.minLength(6),
        Validators.maxLength(20),
        this.validatePassword
      ]],
      //balance: ['', [Validators.required]],
      phoneNum: [''],
        //balance: ['', [Validators.required,
          //Validators.min(0)]],6
        //is_comm: ['', [Validators.required]],
      //remark: ['']
    });
  }

  submitForm() {
    const data = this.getFormData();
    this.userError = '';
    data.balance=0;
    data.remark=null;
    console.log('Inside submitForm of client create component value of data is:' + JSON.stringify(data));
    if (this.frm.valid && (data.password===data.confpassword)) {
      var encrypted= this.http.stringEncryption(data);
   const data1= {data2:encrypted};
      this.service.create(data1).subscribe((res) => this.onSuccess(res));
    }
    else{
      this.userError = 'please enter valid password';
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
        this.tmpplError = res.data.pl;
        this.tmpplError2=res.data.pl;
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

  /*checkBalance(balance: any) {
    this.belance = this.tmpbelance - Number(balance.value);
  }*/

  checkProfitLoss2(pl: any) {
    this.plError2 = this.tmpplError2 - Number(pl.value);
  }
  
  onCancel() {
    this._location.back();
  }

  getFormData() {
    const data = this.frm.value;
    return data;
  }
  SearchPass(e) {
    //this.frmRPass = true;
    //this.frmfPass = true;
  }
  SearchCPass(e) {
    if (this.frm.get('password').value != this.frm.get('confpassword').value) {
      this.isconfirm = true;
    } else {
      this.isconfirm = false;
    }
   // this.frmRcPass = true;
    //this.frmfcPass = true;
  }

  get frmName() { return this.frm.get('name'); }
  get frmUsername() { return this.frm.get('username'); }
  get frmPassword() { return this.frm.get('password'); }
  get frmconfPassword() { return this.frm.get('confpassword'); }
  get frmphoneNum() { return this.frm.get('phoneNum'); }
  //get frmBalance() { return this.frm.get('balance'); }
  //get frmProfitLoss2() { return this.frm.get('is_comm'); }
  // get frmMc() { return this.frm.get('mc'); }
  //get frmRemark() { return this.frm.get('remark'); }

}

