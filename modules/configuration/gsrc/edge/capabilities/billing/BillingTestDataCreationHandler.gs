package edge.capabilities.billing

uses edge.jsonrpc.annotation.JsonRpcMethod
uses edge.jsonrpc.AbstractRpcHandler
uses edge.di.annotations.InjectableNode
uses gw.batchprocess.BatchProcessTestUtil
uses gw.workqueue.WorkQueueTestUtil

class BillingTestDataCreationHandler extends AbstractRpcHandler {

  @InjectableNode
  construct() {
  }

  /**
   * This method can run admin jobs for billing center
   *
   * @param jobname.
   * @return boolean
   */

  @JsonRpcMethod()
  public function runBCAdminJobs(jobName : String) : boolean {
    
    WorkQueueTestUtil.restartWorkersAndWaitUntilWorkFinishedThenStop(BatchProcessType.getTypeKey(jobName));
    BatchProcessTestUtil.startAndWaitForSuccess(BatchProcessType.getTypeKey(jobName), 10)
    return true
  }

 /**
  * This method set the billing type to account level
  *
  * @param accountNumber.
  * @return success string
  */
   @JsonRpcMethod
   public function setBillingAsAccountLevel(accountNumber : String) :boolean {
     var acc = gw.api.database.Query.make(entity.Account).compare("AccountNumber", Equals, accountNumber).select().AtMostOneRow
     gw.transaction.Transaction.runWithNewBundle(\bundle ->{
       bundle.add(acc)
       acc.BillingLevel = BillingLevel.TC_ACCOUNT
     })
     return true
   }
}
