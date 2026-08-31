package edge.capabilities.billing.plugin
uses java.lang.String
uses java.io.StringWriter
uses java.lang.Integer

/**
 * Tokenized writer. Compatible with DemoTokenTokenizer.
 */
final class DemoTokenWriter {
  
  private final var stream = new StringWriter()
  private var atStart = true

  construct() {

  }
  
  public function putString(value : String) : DemoTokenWriter {
    if (atStart) {
      atStart = false
    } else {
      stream.write(':')
    }
    
    for (var i in 0..value.length()-1) {
      final var chr = value.charAt(i)
      switch(chr) {
        case '\\':
          stream.write("\\\\")
          break
        case ':':
          stream.write("\\:")
          break
        default:
          stream.write(chr)
      }
    }
    
    return this
  }
  
  public function putInt(value : int) : DemoTokenWriter {
    return putString(Integer.toString(value))
  }


  public function putLong(value : long) : DemoTokenWriter {
    return putString(java.lang.Long.toString(value))
  }

  public function getString() : String {
    return stream.toString()
  }
  
  
}
