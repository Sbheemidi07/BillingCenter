package edge.capabilities.account

uses edge.jsonrpc.AbstractRpcHandler
uses edge.capabilities.account.plugin.IAccountPlugin
uses edge.jsonrpc.annotation.JsonRpcMethod
uses edge.jsonrpc.IRpcHandler
uses edge.di.annotations.InjectableNode

class GatewayAccountHandler extends AbstractRpcHandler {

  private var _accountPlugin: IAccountPlugin

  @InjectableNode
  @Param("accountPlugin", "Plugin for dealing with accounts")
  construct(
      aAccountPlugin: IAccountPlugin) {
    this._accountPlugin = aAccountPlugin
  }

  /**
   * Verify if an account exists
   * @return
   */
  @JsonRpcMethod
  public function accountExists(accountNumber: String): Boolean {
    return _accountPlugin.accountExists(accountNumber)
  }

}
