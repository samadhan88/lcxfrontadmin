import {Component, OnInit, AfterViewInit, OnDestroy} from '@angular/core';
import { ActionService } from '../../../../_api/index';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {Location} from '@angular/common';
import {ActivatedRoute, Router} from '@angular/router';

@Component({
  selector: 'app-user',
  templateUrl: './index.component.html',
  styleUrls: ['./index.component.css'],
  providers: [ActionService]
})
export class DepositComponent implements OnInit, AfterViewInit, OnDestroy {

  title = 'Users - Deposit';
  breadcrumb: any = [{title: 'Users', url: '/' }, {title: 'Deposit', url: '/' }];

  uid: string;
  frm: FormGroup;
  userError: string;
  parentUser: string;
  thisUser: string;
  pBalance: number;
  cBalance: number;
  tmpbalance: number;
  tmpbalance2: number;
  public lastClickTime: number = 0;
  constructor(
      private service: ActionService,
      private formBuilder: FormBuilder,
      private router: Router,
      private route: ActivatedRoute,
      // tslint:disable-next-line:variable-name
      private _location: Location
      ) {
            this.uid = this.route.snapshot.params.uid;
  }

  ngOnInit() {
    this.createForm();
    this.checkUserData();
  }

  ngAfterViewInit() {
  }

  ngOnDestroy() {
  }

  createForm() {
    this.frm = this.formBuilder.group({
      uid: [this.uid],
      balance: ['', Validators.required],
      remark: ['']
    });
  }

  submitForm() {

    const systemClock = new Date();
    if (systemClock.getTime() - this.lastClickTime < 1000) {
      // this.alert.error('System time-' + systemClock.getTime() + 'Last time-' + this.lastClickTime);
      return;
    }
    this.lastClickTime = systemClock.getTime();
    const data = this.getFormData();
    if (this.frm.valid) {
      this.frm.reset();
      this.frm.patchValue({uid: this.uid });
      this.service.depositBalance(data).subscribe((res) => this.onSuccess(res));
    }
  }

  onSuccess(res) {
    if (res.status === 1) {
      this.frm.reset();
      this._location.back();
    }
  }

  checkUserData() {
    this.service.checkUserDataBoth(this.uid).subscribe((res) => {
      
      this.intCheckUser(res);
    });
  }

  intCheckUser(res) {
    if (res.status === 1) {
      this.userError = '';
      // tslint:disable-next-line:triple-equals
      if ( res.data.pData != undefined ) {
        this.pBalance = this.tmpbalance = res.data.pData.balance;
        this.parentUser = res.data.pData.username;
      }
      // tslint:disable-next-line:triple-equals
      if ( res.data.cData != undefined ) {
        this.cBalance = this.tmpbalance2 = res.data.cData.balance;
        this.thisUser = res.data.cData.username;
        this.title = 'Deposit to ' + this.thisUser;
      }
    }
    if (res.status === 0) {
      // tslint:disable-next-line:triple-equals
      if (res.success != undefined) {
        this.userError = res.success.message;
      }
    }
  }

  checkBalance(balance: any) {
    this.pBalance = Number(this.tmpbalance) - Number(balance.value);
    this.cBalance = Number(this.tmpbalance2) + Number(balance.value);
  }

  onCancel() {
    this._location.back();
  }

  getFormData() {
    const data = this.frm.value;
    return data;
  }

  get frmBalance() { return this.frm.get('balance'); }
  get frmRemark() { return this.frm.get('remark'); }


}

