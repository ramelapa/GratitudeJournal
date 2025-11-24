import { RemovalPolicy, Stack, StackProps } from "aws-cdk-lib";
import { AttributeType, BillingMode, Table } from "aws-cdk-lib/aws-dynamodb";
import { LambdaIntegration, RestApi } from "aws-cdk-lib/aws-apigateway";
import { Runtime } from "aws-cdk-lib/aws-lambda";
import { NodejsFunction } from "aws-cdk-lib/aws-lambda-nodejs";
import { Construct } from "constructs";
import { join } from "path";

export class CloudCleanrStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    const table = new Table(this, "TokensTable", {
      partitionKey: { name: "userId", type: AttributeType.STRING },
      billingMode: BillingMode.PAY_PER_REQUEST,
      removalPolicy: RemovalPolicy.DESTROY
    });

    const commonEnv = {
      TOKENS_TABLE: table.tableName,
      ENCRYPTION_KEY: process.env.ENCRYPTION_KEY || "",
      MOCK: process.env.MOCK || "false"
    };

    const storeToken = new NodejsFunction(this, "StoreTokenFn", {
      runtime: Runtime.NODEJS_18_X,
      entry: join(__dirname, "../../lambdas/storeToken.ts"),
      environment: commonEnv
    });
    table.grantWriteData(storeToken);

    const getToken = new NodejsFunction(this, "GetTokenFn", {
      runtime: Runtime.NODEJS_18_X,
      entry: join(__dirname, "../../lambdas/getToken.ts"),
      environment: commonEnv
    });
    table.grantReadData(getToken);

    const scan = new NodejsFunction(this, "ScanFn", {
      runtime: Runtime.NODEJS_18_X,
      entry: join(__dirname, "../../lambdas/scan.ts"),
      environment: commonEnv
    });

    const duplicates = new NodejsFunction(this, "DuplicatesFn", {
      runtime: Runtime.NODEJS_18_X,
      entry: join(__dirname, "../../lambdas/duplicates.ts"),
      environment: commonEnv
    });

    const deleteFn = new NodejsFunction(this, "DeleteFn", {
      runtime: Runtime.NODEJS_18_X,
      entry: join(__dirname, "../../lambdas/delete.ts"),
      environment: commonEnv
    });

    const api = new RestApi(this, "CloudCleanrApi", {
      restApiName: "CloudCleanr",
      deployOptions: { stageName: "prod" }
    });

    api.root.addResource("storeToken").addMethod("POST", new LambdaIntegration(storeToken));
    api.root.addResource("getToken").addMethod("GET", new LambdaIntegration(getToken));
    api.root.addResource("scan").addMethod("GET", new LambdaIntegration(scan));
    api.root.addResource("duplicates").addMethod("GET", new LambdaIntegration(duplicates));
    api.root.addResource("delete").addMethod("POST", new LambdaIntegration(deleteFn));

    this.addOutputs(api, table.tableName);
  }

  private addOutputs(api: RestApi, tableName: string) {
    this.exportValue(api.url, { name: "CloudCleanrApiUrl" });
    this.exportValue(tableName, { name: "CloudCleanrTokensTable" });
  }
}
