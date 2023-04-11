import {Component, OnInit, AfterViewInit, OnDestroy, Injector} from '@angular/core';
import {ActionService, ClientService,SummaryService} from '../../../../_api/index';
import {AuthIdentityService,HttpService} from '../../../../_services/index';
import {BaseComponent} from '../../../../common/commonComponent';
import { Validators} from '@angular/forms';

declare var $, swal;

interface User {
    id: string;
    name: string;
    username: string;
    plBalance: string;
    balance: string;
    mc: string;
    expose: string;
    available: string;
    avl_balance: string;
  play_balance: string;
    pName: string;
    remark: string;
    isLogin: string;
    creditRef?: string;
  avlcreditRef?: string;
  exposer?: string;
    isActive: string;
    isBlock: {
        text: string;
        class1: string;
        class2: string;
    };
    isLock: {
        text: string;
        class1: string;
        class2: string;
    };
}

class UserObj implements User {
    id: string;
    name: string;
    username: string;
    plBalance: string;
    balance: string;
    mc: string;
    expose: string;
    avl_balance: string;
  play_balance: string;
    available: string;
    pName: string;
    remark: string;
    isLogin: string;
    isActive: string;
    creditRef?: string;
  avlcreditRef?: string;
  exposer?: string;
    isBlock: {
        text: string;
        class1: string;
        class2: string;
    };
    isLock: {
        text: string;
        class1: string;
        class2: string;
    };
}


@Component({
    selector: 'app-user',
    templateUrl: './index.component.html',
    styleUrls: ['./index.component.css'],
    providers: [ClientService, ActionService,SummaryService]
})
export class ManageComponent extends BaseComponent implements OnInit, AfterViewInit, OnDestroy {
    placeId:any;
    page = {start: 1, end: 5};
    user: any;
    aList: User[] = [];
    cItem: User;
    isEmpty = false;
    isLoading = false;
    isLoadMore = true;
    userCount: string = '0';
    loadCount: string = '0';
    dataTableId = 'DataTables_client';
    title = 'Client';
    createUrl = '/users/client/create';
    breadcrumb: any = [{title: 'Client', url: '/'}, {title: 'Manage', url: '/'}];
    SettleUser: string;
    SettleType: string;
    errorSummary: string;
    isSummerySubmit: boolean = false;
    isErrorShow: boolean = false;
    userBalance:number = 0;
    isCheckBox: boolean = false;
    uid = '';
    public frm1:any;


    public notscrolly: boolean = true;
    public notEmptyPost: boolean = true;
    public pageNo: number = 1;
    balance_data:any;

    constructor(
        inj: Injector,
        private service: ClientService,
        private http: HttpService,
        private service1: SummaryService,
        private service2: ActionService) {
        super(inj);
        const auth = new AuthIdentityService();
        if (auth.isLoggedIn()) {
            this.user = auth.getIdentity();
        }
    }

    ngOnInit() {
        this.spinner.show();
        this.createForm();
        this.applyFilters();
    }

    ngAfterViewInit() {
    }

    ngOnDestroy() {
        window.localStorage.removeItem(this.dataTableId);
    }
    selectEventBystatus(type){
        if(Number(type)===1)
         {
          this.service.manage().subscribe((res) => this.onSuccess(res));
         }
         else{
          this.service.manage().subscribe((res) => this.onSuccessAccordingstatus(res,type));
         }
      }

    // onScroll() {
    //     if (this.notEmptyPost && this.isLoadMore && this.notscrolly) {
    //         this.notscrolly = false;
    //         this.pageNo++;
    //         this.applyFilters();
    //     }
    // }

    applyFilters() {
        // const data = {page: this.pageNo};
        this.service.manage().subscribe((res) => this.onSuccess(res));
    }

    onSuccess(res) {

        if (res.status !== undefined && res.status === 1) {
            if (res.data !== undefined && res.data !== undefined) {
                $('#DataTables_client').dataTable().fnDestroy();
                const data: User[] = [];
                this.balance_data = res.user_transction;
                // if (items.length === 0) {
                //     this.notEmptyPost = false;
                // } else {
                //     this.notEmptyPost = true;
                // }
                if (res.data.length > 0) {
                    const items = this.http.stringDecryption(res.data);
                    this.aList = [];
                    // this.loadCount = res.data.loadCount;
                    // this.userCount = res.data.count;
                    for (const item of items) {
                        const cData: User = new UserObj();

                        cData.id = item.id;
                        cData.name = item.name;
                        cData.username = item.username;
                        cData.plBalance = item.pl_balance;
                        cData.mc = item.mc;
                        cData.balance = item.balance;
                        cData.expose = item.expose;
                        cData.available = item.available;
                        cData.avl_balance= item.avl_balance;
            cData.play_balance= item.player_balance;
                        cData.creditRef = item.cr_referance;
                      cData.avlcreditRef = item.avl_credit_ref;
                        cData.remark = item.remark;
                        cData.pName = item.pName;
                        cData.isActive = item.isActive;
                        cData.isBlock = {
                            text: item.isBlock === 1 ? 'User Unblock' : 'User Block',
                            class1: item.isBlock === 1 ? 'success' : 'danger',
                            class2: item.isBlock === 1 ? 'mdi-check' : 'mdi-close'
                        };
                        cData.isLock = {
                            text: item.isLock === 1 ? 'User Bet Unlock' : 'User Bet Lock',
                            class1: item.isLock === 1 ? 'success' : 'danger',
                            class2: item.isLock === 1 ? 'mdi-toggle-switch' : 'mdi-toggle-switch-off'
                        };

                        if(1 === item.isBlock){
                            data.push(cData);
                          }
                        // this.aList.push(cData);
                    }
                } else {
                    this.isEmpty = true;
                }

                this.aList = data;
                console.log('Inside onSuccess of client manage component value of this.aList:' + JSON.stringify(this.aList));
                this.page.end = this.page.end + res.data.length - 1;
                this.initDataTables('DataTables_client');
                // this.notscrolly = true;
            }
        }
        this.spinner.hide();
    }
    onSuccessAccordingstatus(res,statusId) {

        if (res.status !== undefined && res.status === 1) {
            const data= this.http.stringDecryption(res.data);
            if (data !== undefined && data !== undefined) {
                $('#DataTables_client').dataTable().fnDestroy();
                const items = data;
                const data1: User[] = [];
                // if (items.length === 0) {
                //     this.notEmptyPost = false;
                // } else {
                //     this.notEmptyPost = true;
                // }
                if (items.length > 0) {
                    this.aList = [];
                    // this.loadCount = res.data.loadCount;
                    // this.userCount = res.data.count;
                    for (const item of items) {
                        const cData: User = new UserObj();

                        cData.id = item.id;
                        cData.name = item.name;
                        cData.username = item.username;
                        cData.plBalance = item.pl_balance;
                        cData.mc = item.mc;
                        cData.balance = item.balance;
                        cData.expose = item.expose;
                        cData.creditRef = item.cr_referance;
                        cData.avlcreditRef = item.avl_credit_ref;
                        cData.available = item.available;
                        cData.remark = item.remark;
                        cData.pName = item.pName;
                        cData.isActive = item.isActive;
                        cData.isBlock = {
                            text: item.isBlock === 1 ? 'User Unblock' : 'User Block',
                            class1: item.isBlock === 1 ? 'success' : 'danger',
                            class2: item.isBlock === 1 ? 'mdi-check' : 'mdi-close'
                        };
                        cData.isLock = {
                            text: item.isLock === 1 ? 'User Bet Unlock' : 'User Bet Lock',
                            class1: item.isLock === 1 ? 'success' : 'danger',
                            class2: item.isLock === 1 ? 'mdi-toggle-switch' : 'mdi-toggle-switch-off'
                        };

                        if(Number(statusId) === item.isBlock){
                            data1.push(cData);
                          }
                          else if(Number(statusId) === 2){
                            data1.push(cData);
                          }
                          else {}
                        // this.aList.push(cData);
                    }
                } else {
                    this.isEmpty = true;
                }

                this.aList = data1;
                this.page.end = this.page.end + items.length - 1;
                this.initDataTables('DataTables_client');
                // this.notscrolly = true;
            }
        }
        this.spinner.hide();
      }
      clearSettlement(item) {
        //    console.log('Inside clearSettlement of settlement component value of item is:' + JSON.stringify(item));
            this.frm1.reset(); this.userBalance = 0;
            this.isErrorShow = false; this.isCheckBox = false;
            if ( item.role === 'C' ) {
              this.isCheckBox = true;
            }
        
            this.isSummerySubmit = false;
            $('.clear-settlement-admin').modal('show');
            $('body').removeClass('modal-open');
        
            this.SettleUser = item.name;
            let amt;
            let typ;
            this.uid=item.id;
            if(item.plBalance > 0){
              typ = 'plus';
              amt= item.plBalance;
            }
            else{
              typ = 'minus';
              amt=item.plBalance;
              amt= amt * -1;
            }
            this.SettleType = typ;
            this.frm1.patchValue({
              amount: amt,
              tempamount: amt,
              type: this.SettleType,
              uid: item.id
            });
        
          }
        
          submitForm1() {
            if (this.frm1.valid && this.isSummerySubmit === false && !this.isErrorShow ) {
              const data = this.frm1.value; this.isSummerySubmit = true;
              console.log('Inside submitForm of settlement component value of data:' + JSON.stringify(data));
              var encrypted= this.http.stringEncryption(data);
           const data1= {data2:encrypted};
              this.service1.doSettlement(this.uid, data1).subscribe((res) => this.onSubmit(res));
            }
          }
          onSubmit(res) {
            if (res.status === 1) {
              document.getElementById('close-settlement').click();
              this.applyFilters();
            } else {
              this.isErrorShow = true;
              this.errorSummary = res.error.message;
            }
          }

          submitFormAdmin(){
            const data= this.frm.value;
            this.service1.plusCreditReff(data,this.uid).subscribe((res) => this.oncreditReff(res));
            console.log('Inside submitFormAdmin value of data is:' + JSON.stringify(data));
          }
          oncreditReff(res){
            console.log('Inside submitFormAdmin value of data is:' + JSON.stringify(res));
          }

    doStatusUpdate(uid, typ) {
        swal.fire({
            title: 'Are you sure to change this status ?',
            // text: 'Are you sure to logout?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: 'green',
            cancelButtonColor: 'red',
            confirmButtonText: 'confirm'
        }).then((result) => {
            if (result.value) {
                if (typ === 1) {
                    this.service2.doBlockUnblock(uid).subscribe((res) => this.onSuccessStatusUpdate(res));
                } else {
                    this.service2.doLockUnlock(uid).subscribe((res) => this.onSuccessStatusUpdate(res));
                }
            }
        });
    }

    doStatusDelete(uid) {
        swal.fire({
            title: 'Are you sure to delete ?',
            // text: 'Are you sure to logout?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: 'green',
            cancelButtonColor: 'red',
            confirmButtonText: 'confirm'
        }).then((result) => {
            if (result.value) {
                this.service2.doDelete(uid).subscribe((res) => this.onSuccessStatusUpdate(res));
            }
        });
    }

    onSuccessStatusUpdate(res) {
        if (res.status === 1) {
            // this.aList = []; // this.pageNo = 1;
            this.applyFilters();
        }
    }

    createForm() {
        this.frm = this.formBuilder.group({
            client: [''],
        });
        this.frm1 = this.formBuilder.group({
            amount: ['', Validators.required],
            remark: ['', Validators.required],
            tempamount: [''],
            type: [''],
            uid: [''],
            checkbox: [''],
          });
    }

    submitForm() {
        // if (this.frm.valid) {
        this.spinner.show();
        const data = this.frm.value;
        this.service.manage().subscribe((res) => this.onSearch(res));
        // }
    }

    onSearch(res) {
        if (res.status === 1) {
            this.spinner.hide();
            // this.aList = [];
            // this.isLoadMore = false;
            this.onSuccess(res);
        }
    }
    onScroll(ev) {
        console.log("scrolled down!!", ev);
    }
    getFrmData(data){
        this.uid=data.id;
      }
    get frmClient() { return this.frm.get('client'); }
    get frmAmount() { return this.frm1.get('amount'); }
    get frmRemark() { return this.frm1.get('remark'); }
}

