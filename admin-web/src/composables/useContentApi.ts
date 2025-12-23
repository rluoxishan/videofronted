[{
	"resource": "/d:/大三上/软件工程/front_test/admin-system/admin-web/src/utils/request.ts",
	"owner": "typescript",
	"code": "2769",
	"severity": 8,
	"message": "没有与此调用匹配的重载。\n  第 1 个重载(共 4 个)，“(fulfilledFn: (config: AxiosXHR<unknown>) => AxiosXHR<unknown>, rejectedFn: (error: any) => any): number”，出现以下错误。\n    类型“(response: AxiosXHR<unknown>) => ApiResponse”的参数不能赋给类型“(config: AxiosXHR<unknown>) => AxiosXHR<unknown>”的参数。\n      类型“ApiResponse<any>”缺少类型“AxiosXHR<unknown>”中的以下属性: status, statusText, headers, config\n  第 2 个重载(共 4 个)，“(fulfilledFn: (config: AxiosXHR<unknown>) => IPromise<AxiosXHR<unknown>>, rejectedFn: (error: any) => any): number”，出现以下错误。\n    类型“(response: AxiosXHR<unknown>) => ApiResponse”的参数不能赋给类型“(config: AxiosXHR<unknown>) => IPromise<AxiosXHR<unknown>>”的参数。\n      类型“ApiResponse<any>”缺少类型“IPromise<AxiosXHR<unknown>>”中的以下属性: then, catch",
	"source": "ts",
	"startLineNumber": 31,
	"startColumn": 3,
	"endLineNumber": 31,
	"endColumn": 18,
	"origin": "extHost1"
}]