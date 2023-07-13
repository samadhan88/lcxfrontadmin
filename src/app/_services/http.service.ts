import { Injectable } from '@angular/core';
// import { Headers, Http, Response, RequestOptions, URLSearchParams } from '@angular/http';
import {
  HttpHeaders,
  HttpClient,
  HttpResponse,
  HttpInterceptor,
  HttpParams,
} from '@angular/common/http';
import {
  Observable,
  Scheduler,
  TimeoutError,
  SchedulerLike,
  ObservableInput,
  observable,
  throwError,
} from 'rxjs';
import { AuthIdentityService, User } from './auth-identity.service';
import {
  map,
  catchError,
  tap,
  timeout,
  timeoutWith,
  delay,
} from 'rxjs/operators';

import * as CryptoJS from 'crypto-js';
import { Router } from '@angular/router';
import { ToastrService } from './toastr.service';
import { environment } from 'src/environments/environment';

declare var $, toastr;

export class HttpRequestProcessDisplay {
  loader: boolean;
  loaderMessage: string;
  responseMessage: boolean;
}

export class HttpRequestModel {
  header: string;
  url: string;
  method: string;
  params: any;
  body: any;
  headersContentType?: any;
}

export class RequestOption {
  header: string;
  url: string;
  method: string;
  params: any;
  body: any;
  headers: any;
  headersContentType?: any;
}

@Injectable()
export class HttpService {
  enableEncryption: string = 'false';
  public asList: string;

  private CryptoJSAesJson = {
    stringify: function (cipherParams) {
      var j = { ct: cipherParams.ciphertext.toString(CryptoJS.enc.Base64) };
      if (cipherParams.iv) j['iv'] = cipherParams.iv.toString();
      if (cipherParams.salt) j['s'] = cipherParams.salt.toString();
      return JSON.stringify(j);
    },
    parse: function (jsonStr) {
      var j = JSON.parse(jsonStr);
      var cipherParams = CryptoJS.lib.CipherParams.create({
        ciphertext: CryptoJS.enc.Base64.parse(j.ct),
      });
      if (j.iv) cipherParams.iv = CryptoJS.enc.Hex.parse(j.iv);
      if (j.s) cipherParams.salt = CryptoJS.enc.Hex.parse(j.s);
      return cipherParams;
    },
  };

  /* Operator Id */

  operatorId = 1;

  //  operatorId = 1;            // lcx247 theme-04
  //  operatorId = 10011;            //baji365 theme-01
  //  operatorId = 10012;            //betway247 theme-01
  //  operatorId = 10013;            //Winbuzz theme-04
  //  operatorId = 10014;            //7wickets theme-04
  //  operatorId = 10015;            //baji9 theme-01
  //  operatorId = 10016;            //9sports theme-02
  //  operatorId = 10017;            //7sports theme-01
   //  operatorId = 10018;            //mega247 theme-02

  // For production
   //baseUrl = 'https://adminapi.lcx247.live/api/';
   //base1Url = 'https://adminapi.lcx247.live/api/';
   //base2Url = 'https://api.lcx247.live/api/';
   //nodeUrl = 'https://fglliveodds8443.lcx247.live/m/';
   //base4Url = 'http://51.195.159.115:3000/master';

    baseUrl = 'https://stagingadminapi.7wickets.io/api/';
    base1Url = 'https://gameapi.lcx247.live/api/';
   base2Url = 'https://gameapi.lcx247.live/api/';
  base4Url= 'http://51.195.159.115:3000/master';
  nodeUrl= ' https://7wickets.io:8443/m/';

  /* Live URL */
  // build command
  // node ./replace.build.js && ng build --prod --aot=true --output-hashing=all && node ./versioning.build.js

  display: HttpRequestProcessDisplay;

  constructor(
    private http: HttpClient,
    private router: Router,
    private _toastr: ToastrService
  ) {
    window['operatorId'] = this.operatorId;
    window['themeName'] = 'default'; // default, 1, 2, 3, 4, 5
  }

  /**
   * Before any Request.
   */
  private beforeRequest(): void {
    if (this.display.loader) {
      var message = 'Please Wait...';

      if (this.display.loaderMessage !== '') {
        message = this.display.loaderMessage;
      }
    }
  }

  /**
   * After any request.
   */
  private afterRequest(): void {
    if (this.display.loader) {
      //  mApp.unblockPage();
    }
  }

  /**
   * Request options.
   * @param options
   * @returns {RequestOptionsArgs}
   */
  private requestOptions(
    httpRequest: HttpRequestModel,
    options?: RequestOption
  ): RequestOption {
    let rData = httpRequest.body;

    let headers = {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache, no-store',
      encryption: this.enableEncryption,
      // 'language': cLang,
      // 'apiversion': '2.0',
    };

    options = new RequestOption();

    if (httpRequest.header === 'Auth') {
      try {
        let auth = new AuthIdentityService();

        if (auth.isLoggedIn()) {
          let user = auth.getIdentity();
          headers['Authorization'] = 'Bearer ' + user.token;
        } else {
          auth.logOut(this.router);
          // this._toastr.error('Your Session has been expired, please login again.', 'Logout');
        }
      } catch (e) {}
    } else {
    }

    let body = {};
    if (this.enableEncryption === 'true') {
      body = { data: this.encryptData(rData) };
    } else {
      body = rData;
    }
    options.body = body;
    options.params = httpRequest.params;
    options.method = httpRequest.method;
    options.headers = new HttpHeaders(headers);

    return options;
  }

  private encryptData(rData) {
    // tslint:disable-next-line:max-line-length
    const encrypted = CryptoJS.AES.encrypt(
      JSON.stringify(rData),
      'ca0761c0b720b9ce1c93183d8f03d854',
      { format: this.CryptoJSAesJson }
    ).toString();
    //   const key = CryptoJS.enc.Utf8.parse('ca0761c0b720b9ce1c93183d8f03d854');
    // const iv = CryptoJS.enc.Utf8.parse('9c3243c35e6cb118');
    // const data = JSON.stringify(rData);
    // const options = {keySize: 128 / 8, iv: iv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7};
    // const encrypted = CryptoJS.AES.encrypt(data, key, options);
    //
    // return encrypted.toString();
    return encrypted;
  }

  stringEncryption(data: any) {
    var key = CryptoJS.enc.Hex.parse('0123456789abcdef0123456789abcdef');
    var iv = CryptoJS.enc.Hex.parse('abcdef9876543210abcdef9876543210');
    var encrypted = CryptoJS.AES.encrypt(JSON.stringify(data), key, {
      iv: iv,
      padding: CryptoJS.pad.ZeroPadding,
    }).toString();
    return encrypted;
  }
  stringDecryption(data: any) {
    //console.log('Inside stringDecryption value of data is:' + data);
    var key = CryptoJS.enc.Hex.parse('0123456789abcdef0123456789abcdef');
    var iv = CryptoJS.enc.Hex.parse('abcdef9876543210abcdef9876543210');
    let decrypted = CryptoJS.AES.decrypt(data, key, {
      iv: iv,
      padding: CryptoJS.pad.ZeroPadding,
    }).toString(CryptoJS.enc.Utf8);
    this.asList = this.cleanString(decrypted);
    //console.log('Inside stringDecryption value of this.asList is:' + this.asList);
    const obj = JSON.parse(this.asList);
    //console.log('Inside stringDecryption value of obj is:' + JSON.stringify(obj));
    return obj;
  }

  cleanString(input) {
    //console.log('Inside cleanString value of input is:' + input);
    var output = '';
    for (var i = 0; i < input.length; i++) {
      if (input.charCodeAt(i) <= 127 && input.charCodeAt(i) > 16) {
        output += input.charAt(i);
        // console.log('I:'+ i +' input[i]:'+ input[i] + ' input.charCodeAt(i):' + input.charCodeAt(i));
      }
    }
    return output;
  }

  themeDefaultSetting(theme) {
    switch (theme) {
      case 1:
        return {
          assetsUrl: 'assets/images/',
          uploadsUrl: '',
          operatorId: '1',
          system_key: 'skysportkMDIJiLCPC',
          logo: 'assets/images/lcxlogo.png',
          logo_small: 'assets/images/lcxfavicon.ico',
          favIcon: 'assets/images/lcxfavicon.ico',
          theme_id: '1',
          systemname: 'Welcome Admin',
          isActiveSYS: -1,
          systemInActiveMsg: '',
          primaryColor: '#059796',
          themeClass: 'operator-id-1',
          apkdownloadLink: '/download/lcx247.apk',
          downloadTag: 'Royalhub',
          rightUrl:
            'All rights reserved by 7wickets. Underage gambling is an offence.',
        };
        break;

      case 10011:
        return {
          assetsUrl: 'assets/images/',
          uploadsUrl: '',
          operatorId: '10011',
          system_key: 'qAQtkeE5t5sh',
          logo: 'assets/images/new-logos/Baji365Logo.png',
          logo_small: 'assets/images/new-logos/Baji365favicon.ico',
          favIcon: 'assets/images/new-logos/Baji365favicon.ico',
          theme_id: '1',
          systemname: 'Welcome Admin',
          isActiveSYS: -1,
          systemInActiveMsg: '',
          primaryColor: '#059796',
          themeClass: 'operator-id-1',
          apkdownloadLink: '/download/Baji365Logo.apk',
          downloadTag: 'Baji365favicon',
          rightUrl:
            'All rights reserved by Baji365. Underage gambling is an offence.',
        };
        break;

      case 10012:
        return {
          assetsUrl: 'assets/images/',
          uploadsUrl: '',
          operatorId: '10012',
          system_key: 'irD3rTiVL8ke',
          logo: 'assets/images/new-logos/Betway247.png',
          logo_small: 'assets/images/new-logos/Betwayfavicon.ico',
          favIcon: 'assets/images/new-logos/Betwayfavicon.ico',
          theme_id: '1',
          systemname: 'Welcome Admin',
          isActiveSYS: -1,
          systemInActiveMsg: '',
          primaryColor: '#059796',
          themeClass: 'operator-id-1',
          apkdownloadLink: '/download/Betway247.apk',
          downloadTag: 'Betway247',
          rightUrl:
            'All rights reserved by Betway247. Underage gambling is an offence.',
        };
        break;

      case 10013:
        return {
          assetsUrl: 'assets/images/',
          uploadsUrl: '',
          operatorId: '10013',
          system_key: '9BvPqooXI6mD',
          logo: 'assets/images/new-logos/Winbuzz.png',
          logo_small: 'assets/images/new-logos/Winbuzzfavicon.ico',
          favIcon: 'assets/images/new-logos/Winbuzzfavicon.ico',
          theme_id: '1',
          systemname: 'Welcome Admin',
          isActiveSYS: -1,
          systemInActiveMsg: '',
          primaryColor: '#059796',
          themeClass: 'operator-id-1',
          apkdownloadLink: '/download/Betway247.apk',
          downloadTag: 'Betway247',
          rightUrl:
            'All rights reserved by Winbuzz. Underage gambling is an offence.',
        };
        break;

      case 10014:
        return {
          assetsUrl: 'assets/images/',
          uploadsUrl: '',
          operatorId: '10014',
          system_key: 'WfRpjeUIYIpJ',
          logo: 'assets/images/new-logos/7Wickets.png',
          logo_small: 'assets/images/new-logos/7Wicketsfavicon.ico',
          favIcon: 'assets/images/new-logos/7Wicketsfavicon.ico',
          theme_id: '1',
          systemname: 'Welcome Admin',
          isActiveSYS: -1,
          systemInActiveMsg: '',
          primaryColor: '#059796',
          themeClass: 'operator-id-1',
          apkdownloadLink: '/download/7Wickets.apk',
          downloadTag: '7Wickets',
          rightUrl:
            'All rights reserved by 7Wickets. Underage gambling is an offence.',
        };
        break;

      case 10015:
        return {
          assetsUrl: 'assets/images/',
          uploadsUrl: '',
          operatorId: '10015',
          system_key: 'mwGDbtga7NA4',
          logo: 'assets/images/new-logos/baji9logo.png',
          logo_small: 'assets/images/new-logos/Baji9favicon.ico',
          favIcon: 'assets/images/new-logos/Baji9favicon.ico',
          theme_id: '1',
          systemname: 'Welcome Admin',
          isActiveSYS: -1,
          systemInActiveMsg: '',
          primaryColor: '#059796',
          themeClass: 'operator-id-1',
          apkdownloadLink: '/download/baji9.apk',
          downloadTag: 'baji9',
          rightUrl:
            'All rights reserved by baji9. Underage gambling is an offence.',
        };
        break;

      case 10016:
        return {
          assetsUrl: 'assets/images/',
          uploadsUrl: '',
          operatorId: '10016',
          system_key: 'Atz5woCQD0AGNFb',
          logo: 'assets/images/new-logos/9sportslogo.png',
          logo_small: 'assets/images/new-logos/9SportsFevicon.ico',
          favIcon: 'assets/images/new-logos/9SportsFevicon.ico',
          theme_id: '1',
          systemname: 'Welcome Admin',
          isActiveSYS: -1,
          systemInActiveMsg: '',
          primaryColor: '#059796',
          themeClass: 'operator-id-1',
          apkdownloadLink: '/download/9 Sports.apk',
          downloadTag: 'baji9',
          rightUrl:
            'All rights reserved by 9 Sports. Underage gambling is an offence.',
        };
        break;

        case 10017:
          return {
            assetsUrl: 'assets/images/',
            uploadsUrl: '',
            operatorId: '10017',
            system_key: 'FTX9hxKQzq6hRrb',
            logo: 'assets/images/new-logos/7Sportslogo.png',
            logo_small: 'assets/images/new-logos/7sportsfevicon.ico',
            favIcon: 'assets/images/new-logos/7sportsfevicon.ico',
            theme_id: '1',
            systemname: 'Welcome Admin',
            isActiveSYS: -1,
            systemInActiveMsg: '',
            primaryColor: '#059796',
            themeClass: 'operator-id-1',
            apkdownloadLink: '/download/7 Sports.apk',
            downloadTag: 'baji9',
            rightUrl:
              'All rights reserved by 7 Sports. Underage gambling is an offence.',
          };
          break;
          case 10018:
            return {
              assetsUrl: 'assets/images/',
              uploadsUrl: '',
              operatorId: '10018',
              system_key: 'Zs4U4EQefzI92X5',
              logo: 'assets/images/new-logos/mega247logo.png',
              logo_small: 'assets/images/new-logos/mega247favi.ico',
              favIcon: 'assets/images/new-logos/mega247favi.ico',
              theme_id: '1',
              systemname: 'Welcome Admin',
              isActiveSYS: -1,
              systemInActiveMsg: '',
              primaryColor: '#059796',
              themeClass: 'operator-id-1',
              apkdownloadLink: '/download/mega247.apk',
              downloadTag: 'baji9',
              rightUrl:
                'All rights reserved by Mega247. Underage gambling is an offence.',
            };
            break;
    }
  }

  init(
    httpRequest: HttpRequestModel,
    display: HttpRequestProcessDisplay
  ): Observable<any> {
    this.display = display;
    let options = this.requestOptions(httpRequest);
    //console.log('Inside http service value of url is:' + JSON.stringify(this.baseUrl + httpRequest.url));
    if (
      httpRequest.body !== undefined &&
      httpRequest.body.status !== undefined &&
      httpRequest.body.status === true
    ) {
      httpRequest.body = '';
      return this.request(httpRequest.url, options);
    }
    return this.request(this.baseUrl + httpRequest.url, options);
  }
  initMarket(
    httpRequest: HttpRequestModel,
    display: HttpRequestProcessDisplay
  ): Observable<any> {
    this.display = display;
    let options = this.requestOptions(httpRequest);
    //console.log('Inside http service value of url is:' + JSON.stringify(this.baseUrl + httpRequest.url));
    if (
      httpRequest.body !== undefined &&
      httpRequest.body.status !== undefined &&
      httpRequest.body.status === true
    ) {
      httpRequest.body = '';
      return this.request(httpRequest.url, options);
    }
    return this.request(this.base4Url + httpRequest.url, options);
  }

  initList(
    httpRequest: HttpRequestModel,
    display: HttpRequestProcessDisplay
  ): Observable<any> {
    this.display = display;
    let options = this.requestOptions(httpRequest);

    if (
      httpRequest.body !== undefined &&
      httpRequest.body.status !== undefined &&
      httpRequest.body.status === true
    ) {
      httpRequest.body = '';
      return this.request(httpRequest.url, options);
    }
    return this.request(this.base1Url + httpRequest.url, options);
  }

  initNode(
    httpRequest: HttpRequestModel,
    display: HttpRequestProcessDisplay
  ): Observable<any> {
    this.display = display;
    let options = this.requestOptions(httpRequest);

    if (
      httpRequest.body !== undefined &&
      httpRequest.body.status !== undefined &&
      httpRequest.body.status === true
    ) {
      httpRequest.body = '';
      return this.request(httpRequest.url, options);
    }
    return this.request(this.nodeUrl + httpRequest.url, options);
  }
  initMin(
    httpRequest: HttpRequestModel,
    display: HttpRequestProcessDisplay
  ): Observable<any> {
    this.display = display;
    let options = this.requestOptions(httpRequest);

    if (
      httpRequest.body !== undefined &&
      httpRequest.body.status !== undefined &&
      httpRequest.body.status === true
    ) {
      httpRequest.body = '';
      return this.request(httpRequest.url, options);
    }
    return this.request(this.base2Url + httpRequest.url, options);
  }

  initOther(
    httpRequest: HttpRequestModel,
    display: HttpRequestProcessDisplay
  ): Observable<any> {
    this.display = display;
    let options = this.requestOptions(httpRequest);

    if (
      httpRequest.body !== undefined &&
      httpRequest.body.status !== undefined &&
      httpRequest.body.status === true
    ) {
      httpRequest.body = '';
      return this.request(httpRequest.url, options);
    }
    return this.request(httpRequest.url, options);
  }

  request(url: string, option: RequestOption): Observable<any> {
    this.beforeRequest();
    let timeOutVal = 60000;
    if (url.includes('account-statement-month')) {
      timeOutVal = 120000;
    }

    return this.http.request(option.method, url, option).pipe(
      timeout(timeOutVal),
      map((response: any) => this.mapResponse(response)),
      catchError((err: any, cught: any) => this.onCatch(err, cught)),
      tap(
        (res: any) => {
          return this.onSuccess(res);
        },
        (error: any) => {
          this.onError(error);
          console.error(error);
        }
      )
    );
  }

  private mapResponse(res: string): string {
    if (res['data'] !== undefined && this.enableEncryption === 'true') {
      res['data'] = this.decryptData(res['data']);
    }
    return res;
  }

  private onRequestTimeOut(): ObservableInput<{}> {
    return [
      new Observable((observable) => {
        return observable;
      }),
    ];
  }

  /*
   * onSuccess
   * @param res
   */

  private onSuccess(res: any) {
    // console.log('Inside request of http service value of error:' +JSON.stringify(res));
    this.afterRequest();
    //debugger;
    if (res['error'] !== undefined) {
      if (
        res['error']['httpStatus'] === 503 ||
        res['error']['httpStatus'] === 444
      ) {
        let auth = new AuthIdentityService();
        auth.logOut(this.router);
        // this._toastr.error('Your Session has been expired, please login again.', 'Logout');
      }
    }

    if (res['status'] === 1) {
      if (this.display.responseMessage) {
        let msg = 'Success!';

        if (res['success']['message'] != undefined) {
          msg = res['success']['message'];
        }

        var content;
        if (
          res['error'] !== undefined &&
          res['error']['message'] !== undefined
        ) {
          this._toastr.error(res['error']['message'], 'Error');
        } else {
          console.log(
            'Inside http service value msg is:' + JSON.stringify(msg)
          );
          this._toastr.success(msg, 'success');
        }
      }
    } else if (res['api_status'] === 402 || res['code'] === 444) {
      let msg = 'Unauthorize Access!';
      if (res['error'] !== undefined && res['error']['message'] !== undefined) {
        msg = res['error']['message'];
      }
      let auth = new AuthIdentityService();
      auth.logOut(this.router);
      // this._toastr.error(msg, 'Unauthorize Access!');
    } else {
      let msg = 'Something went wrong!';
      if (res.error !== undefined) {
        msg = res.error.message;
      }
      if (this.display.responseMessage) {
        this._toastr.error(msg, 'Error');
      }
    }

    return res;
  }

  private decryptData(res: string): any {
    // tslint:disable-next-line:max-line-length
    const decrypted = JSON.parse(
      CryptoJS.AES.decrypt(res, 'ca0761c0b720b9ce1c93183d8f03d854', {
        format: this.CryptoJSAesJson,
      }).toString(CryptoJS.enc.Utf8)
    );
    return decrypted;

    //   const key = CryptoJS.enc.Utf8.parse('ca0761c0b720b9ce1c93183d8f03d854');
    // const ivv = CryptoJS.enc.Utf8.parse('9c3243c35e6cb118');
    //
    // const decrypted = CryptoJS.AES.decrypt(res, key, {keySize: 128 / 8, iv: ivv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7});
    //
    // return JSON.parse(decrypted.toString(CryptoJS.enc.Utf8));
  }

  private onCatch(error: any, caught: Observable<any>): Observable<any> {
    // debugger;
    this.afterRequest();
    return throwError(error);
  }

  /**
   * onError
   * @param error
   */
  private onError(error: any) {
    // In a real world app, you might use a remote logging infrastructure

    let errMsg: string;
    // debugger;
    if (error instanceof HttpResponse) {
      const body = error;
      const err = body.status === 2 ? body : JSON.stringify(body);

      // this.displayMessage('error', err);
      // $.notify(err, 'danger');

      return throwError(err);
    } else {
      errMsg = error.message ? error.message : error.toString();
    }

    // this.displayMessage('error', errMsg);
    // $.notify(errMsg, 'danger');

    return throwError(errMsg);
  }
}
