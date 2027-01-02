# Decompose a large service without distributing state

**Task:** support a second output format in a service that receives jobs, queues work and writes output. Its event loop decides which job is current. A worker owns the encoder and output stream.

**Before** (pseudocode, successful path only):

```text
worker(job):
    for item in job.queue:
        notifyCapacity(job.id)
        if encoder supports streaming:
            writeStreamed(item)
        else:
            result = encoder.encode(item)
            recordEncoding(result)
            validate(result)
            ensureOutputOpen()
            output.write(convert(result))
    output.drainIfOpen()
```

Changing the buffered format requires editing queue orchestration. The streamed path already has a name; give the buffered path the same treatment.

**After** (same scope):

```text
worker(job):
    for item in job.queue:
        notifyCapacity(job.id)
        if encoder supports streaming:
            writeStreamed(item)
        else:
            writeBuffered(item)
    output.drainIfOpen()

writeBuffered(item):
    result = encoder.encode(item)
    recordEncoding(result)
    validate(result)
    ensureOutputOpen()
    output.write(convert(result))
```

Keep the existing worker's cancellation checks, failure reporting and cleanup around both paths. Preserve the time at which capacity is announced and encoding is recorded. Do not silently move a metric from “encoded” to “written”.

**Next decision:** if both paths repeat lazy opening, format validation and reuse, put those operations on a worker-local output owner. Pass only the required capabilities. Do not move current-job selection or queue ownership there. Keep the branch unless algorithm selection spreads to other operations.

**Check:** no output opens for an empty job; two items reuse the stream; encoding success followed by a write error still records encoding; cancellation releases resources; stale completion cannot finish a newer job.

**Stop:** a format change now touches the appropriate writer, not job admission. Splitting the original file alone would not have achieved that.
