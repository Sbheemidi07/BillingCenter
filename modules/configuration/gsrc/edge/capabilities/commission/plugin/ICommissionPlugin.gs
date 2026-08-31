package edge.capabilities.commission.plugin

uses edge.capabilities.commission.dto.CommissionDTO
uses edge.capabilities.commission.dto.PolicyCommissionDTO
uses edge.capabilities.commission.dto.PolicyCommissionSummaryDTO
uses edge.capabilities.commission.dto.PolicyPeriodDTO
uses edge.capabilities.commission.dto.StatementDTO
uses edge.capabilities.commission.dto.StatementPolicyDTO
uses edge.security.authorization.EdgeAuthorizationDTO

interface ICommissionPlugin {

  function getPoliciesInForceByAccount(accountID: String) : PolicyCommissionDTO[]

  function getCommissionsTransactionsByAccount(accountID: String) : CommissionDTO[]

  function getAuthorizationsForPolicies(policies: PolicyPeriod[]): List<EdgeAuthorizationDTO>

  function getPolicyPeriods(policyNumber: String): PolicyPeriodDTO[]

  function getPolicyCommissionSummary(policyNumber: String, termNumber: int, producerCodes: String[]): PolicyCommissionSummaryDTO

  function getCommissionsTransactionsByPolicyPeriod(policyNumber: String, termNumber: int): CommissionDTO[]

  function getStatements(producerCode: String): StatementDTO[]

  function getStatementPolicies(statement: String): StatementPolicyDTO[]

}
