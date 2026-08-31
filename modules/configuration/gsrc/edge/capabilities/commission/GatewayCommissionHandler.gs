package edge.capabilities.commission

uses edge.capabilities.commission.dto.CommissionDTO
uses edge.capabilities.commission.dto.PolicyCommissionDTO
uses edge.capabilities.commission.dto.PolicyCommissionSummaryDTO
uses edge.capabilities.commission.dto.PolicyPeriodDTO
uses edge.capabilities.commission.dto.StatementDTO
uses edge.capabilities.commission.dto.StatementPolicyDTO
uses edge.capabilities.commission.plugin.ICommissionPlugin
uses edge.jsonrpc.annotation.JsonRpcMethod
uses edge.jsonrpc.AbstractRpcHandler
uses edge.di.annotations.InjectableNode

class GatewayCommissionHandler extends AbstractRpcHandler {

  private var _commissionPlugin: ICommissionPlugin

  @InjectableNode
  @Param("commissionPlugin", "Plugin for dealing with commissions")
  construct(
      commissionPlugin: ICommissionPlugin) {
    this._commissionPlugin = commissionPlugin
  }

  /**
   * Search policies in force by account
   * @return
   */
  @JsonRpcMethod
  public function getPoliciesInForceByAccount(accountID: String): PolicyCommissionDTO[] {
    return _commissionPlugin.getPoliciesInForceByAccount(accountID)
  }

  /**
   * Search commissions transactions filtered by account
   * @return
   */
  @JsonRpcMethod
  public function getCommissionsTransactionsByAccount(accountID: String): CommissionDTO[] {
    return _commissionPlugin.getCommissionsTransactionsByAccount(accountID)
  }

  /**
   * Search policy periods filtered by policy number
   * @return
   */
  @JsonRpcMethod
  public function getPolicyPeriods(policyNumber: String): PolicyPeriodDTO[] {
    return _commissionPlugin.getPolicyPeriods(policyNumber)
  }

  /**
   * Returns the policy commission summary of a policy period
   * @return
   */
  @JsonRpcMethod
  public function getPolicyCommissionSummary(policyNumber: String, termNumber: int, producerCodes: String[]): PolicyCommissionSummaryDTO {
    return _commissionPlugin.getPolicyCommissionSummary(policyNumber, termNumber, producerCodes)
  }

  /**
   * Search commissions transactions filtered by policy period
   * @return
   */
  @JsonRpcMethod
  public function getCommissionsTransactionsByPolicyPeriod(policyNumber: String, termNumber: int): CommissionDTO[] {
    return _commissionPlugin.getCommissionsTransactionsByPolicyPeriod(policyNumber, termNumber)
  }

  /**
   * Return commissions statements filtered by producer
   * @return
   */
  @JsonRpcMethod
  public function getStatements(producerCode: String): StatementDTO[] {
    return _commissionPlugin.getStatements(producerCode)
  }

  /**
   * Return commissions statements policies filtered by statement
   * @return
   */
  @JsonRpcMethod
  public function getStatementPolicies(statement: String): StatementPolicyDTO[] {
    return _commissionPlugin.getStatementPolicies(statement)
  }

}
