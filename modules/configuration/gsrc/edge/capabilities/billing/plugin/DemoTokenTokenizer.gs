package edge.capabilities.billing.plugin

uses java.io.Closeable
uses java.io.Reader
uses java.lang.StringBuffer
uses java.io.EOFException
uses java.lang.Integer
uses java.lang.NumberFormatException
uses java.io.IOException
uses java.io.StringReader

/**
 * Tokenizer for a demo token. This tokenizer is not thread-safe.
 */
class DemoTokenTokenizer implements Closeable {
  
  private var _stream : Reader
  private var _eof = false

  private construct(stream : Reader) {
    this._stream = stream
  }
  
  /**
   * Reads a next token. Returns next token or null if EOF is reached.
   */
  internal function nextToken() : String {
    if (_eof) {
      return null
    }
    final var rb = new StringBuffer()
    /* BC 8 workarond. It requires unreacheable return statement. */
    var flag = true
    while (flag) {
      final var chr = _stream.read()
      if (chr < 0) {
        _eof = true
        return rb.toString()
      }
      
      if (chr == '\\') {
        final var unescaped = _stream.read()
        if (unescaped < 0) {
          throw new EOFException("Unexpected end of stream after escape char")
        }
        rb.append(chr as char)
      } else if (chr == ':') {
        return rb.toString()
      } else {
        rb.append(chr as char)
      }
    }
    return rb.toString()
  }
  
  internal function nextInt() : int {
    final var token = nextToken()
    if (token == null) {
      throw new EOFException("Int expected but EOF found")
    }
    
    try {
      return Integer.parseInt(token)
    } catch (e : NumberFormatException) {
      throw new IOException("Mailformed integer in the input", e)
    }
  }

  internal function nextLong() : long {
    final var token = nextToken()
    if (token == null) {
      throw new EOFException("Int expected but EOF found")
    }

    try {
      return java.lang.Long.parseLong(token)
    } catch (e : NumberFormatException) {
      throw new IOException("Mailformed integer in the input", e)
    }
  }

  
  internal function nextString() : String {
    final var token = nextToken()
    if (token == null) {
      throw new EOFException("String expected but EOF found")
    }
    return token
  }

  override function close() {
    _stream.close()
  }
  
  internal static function tokenize(input : String) : DemoTokenTokenizer {
    return new DemoTokenTokenizer(new StringReader(input))
  }
}
