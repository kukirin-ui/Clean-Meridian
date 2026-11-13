.class Lcom/meridian/nullcloud/NcBridge$3;
.super Ljava/lang/Object;
.source "NcBridge.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lcom/meridian/nullcloud/NcBridge;->llm(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lcom/meridian/nullcloud/NcBridge;

.field final synthetic val$body:Ljava/lang/String;

.field final synthetic val$endpoint:Ljava/lang/String;

.field final synthetic val$id:Ljava/lang/String;


# direct methods
.method constructor <init>(Lcom/meridian/nullcloud/NcBridge;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .locals 0
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .prologue
    .line 192
    iput-object p1, p0, Lcom/meridian/nullcloud/NcBridge$3;->this$0:Lcom/meridian/nullcloud/NcBridge;

    iput-object p2, p0, Lcom/meridian/nullcloud/NcBridge$3;->val$endpoint:Ljava/lang/String;

    iput-object p3, p0, Lcom/meridian/nullcloud/NcBridge$3;->val$id:Ljava/lang/String;

    iput-object p4, p0, Lcom/meridian/nullcloud/NcBridge$3;->val$body:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .locals 15

    .prologue
    const/4 v14, 0x2

    const/4 v13, 0x1

    const/4 v3, 0x0

    .line 193
    .line 194
    const-string v0, ""

    .line 195
    const/4 v2, 0x0

    .line 197
    :try_start_0
    iget-object v1, p0, Lcom/meridian/nullcloud/NcBridge$3;->val$endpoint:Ljava/lang/String;

    const/16 v4, 0x1388

    const v5, 0xdbba0

    invoke-static {v1, v4, v5}, Lcom/meridian/nullcloud/NcNet;->open(Ljava/lang/String;II)Ljava/net/HttpURLConnection;

    move-result-object v2

    .line 198
    iget-object v1, p0, Lcom/meridian/nullcloud/NcBridge$3;->this$0:Lcom/meridian/nullcloud/NcBridge;

    iget-object v1, v1, Lcom/meridian/nullcloud/NcBridge;->live:Ljava/util/Map;

    monitor-enter v1
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_1
    .catchall {:try_start_0 .. :try_end_0} :catchall_3

    :try_start_1
    iget-object v4, p0, Lcom/meridian/nullcloud/NcBridge$3;->this$0:Lcom/meridian/nullcloud/NcBridge;

    iget-object v4, v4, Lcom/meridian/nullcloud/NcBridge;->live:Ljava/util/Map;

    iget-object v5, p0, Lcom/meridian/nullcloud/NcBridge$3;->val$id:Ljava/lang/String;

    invoke-interface {v4, v5, v2}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    monitor-exit v1
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    .line 199
    :try_start_2
    const-string v1, "POST"

    invoke-virtual {v2, v1}, Ljava/net/HttpURLConnection;->setRequestMethod(Ljava/lang/String;)V

    .line 200
    const/4 v1, 0x1

    invoke-virtual {v2, v1}, Ljava/net/HttpURLConnection;->setDoOutput(Z)V

    .line 201
    const-string v1, "Content-Type"

    const-string v4, "application/json"

    invoke-virtual {v2, v1, v4}, Ljava/net/HttpURLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    .line 202
    const-string v1, "Accept"

    const-string v4, "text/event-stream"

    invoke-virtual {v2, v1, v4}, Ljava/net/HttpURLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    .line 203
    invoke-virtual {v2}, Ljava/net/HttpURLConnection;->getOutputStream()Ljava/io/OutputStream;

    move-result-object v1

    .line 204
    iget-object v4, p0, Lcom/meridian/nullcloud/NcBridge$3;->val$body:Ljava/lang/String;

    const-string v5, "UTF-8"

    invoke-virtual {v4, v5}, Ljava/lang/String;->getBytes(Ljava/lang/String;)[B

    move-result-object v4

    invoke-virtual {v1, v4}, Ljava/io/OutputStream;->write([B)V

    .line 205
    invoke-virtual {v1}, Ljava/io/OutputStream;->close()V

    .line 206
    invoke-virtual {v2}, Ljava/net/HttpURLConnection;->getResponseCode()I
    :try_end_2
    .catch Ljava/lang/Throwable; {:try_start_2 .. :try_end_2} :catch_1
    .catchall {:try_start_2 .. :try_end_2} :catchall_3

    move-result v1

    .line 207
    const/16 v4, 0x190

    if-lt v1, v4, :cond_1

    :try_start_3
    invoke-virtual {v2}, Ljava/net/HttpURLConnection;->getErrorStream()Ljava/io/InputStream;

    move-result-object v4

    .line 208
    :goto_0
    if-eqz v4, :cond_3

    .line 209
    new-instance v5, Ljava/io/InputStreamReader;

    const-string v6, "UTF-8"

    invoke-direct {v5, v4, v6}, Ljava/io/InputStreamReader;-><init>(Ljava/io/InputStream;Ljava/lang/String;)V

    .line 210
    const/16 v4, 0x1000

    new-array v4, v4, [C

    .line 212
    :goto_1
    invoke-virtual {v5, v4}, Ljava/io/Reader;->read([C)I

    move-result v6

    if-lez v6, :cond_2

    .line 213
    iget-object v7, p0, Lcom/meridian/nullcloud/NcBridge$3;->this$0:Lcom/meridian/nullcloud/NcBridge;

    const-string v8, "ncTok"

    const/4 v9, 0x2

    new-array v9, v9, [Ljava/lang/String;

    const/4 v10, 0x0

    iget-object v11, p0, Lcom/meridian/nullcloud/NcBridge$3;->val$id:Ljava/lang/String;

    invoke-static {v11}, Lcom/meridian/nullcloud/NcBridge;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v11

    aput-object v11, v9, v10

    const/4 v10, 0x1

    new-instance v11, Ljava/lang/String;

    const/4 v12, 0x0

    invoke-direct {v11, v4, v12, v6}, Ljava/lang/String;-><init>([CII)V

    invoke-static {v11}, Lcom/meridian/nullcloud/NcBridge;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    aput-object v6, v9, v10

    invoke-virtual {v7, v8, v9}, Lcom/meridian/nullcloud/NcBridge;->cb(Ljava/lang/String;[Ljava/lang/String;)V
    :try_end_3
    .catch Ljava/lang/Throwable; {:try_start_3 .. :try_end_3} :catch_0
    .catchall {:try_start_3 .. :try_end_3} :catchall_3

    goto :goto_1

    .line 217
    :catch_0
    move-exception v0

    .line 218
    :goto_2
    :try_start_4
    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    move-result-object v5

    invoke-virtual {v5}, Ljava/lang/Class;->getSimpleName()Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    const-string v5, ": "

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    invoke-virtual {v0}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v4, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;
    :try_end_4
    .catchall {:try_start_4 .. :try_end_4} :catchall_3

    move-result-object v0

    .line 220
    iget-object v4, p0, Lcom/meridian/nullcloud/NcBridge$3;->this$0:Lcom/meridian/nullcloud/NcBridge;

    iget-object v4, v4, Lcom/meridian/nullcloud/NcBridge;->live:Ljava/util/Map;

    monitor-enter v4

    :try_start_5
    iget-object v5, p0, Lcom/meridian/nullcloud/NcBridge$3;->this$0:Lcom/meridian/nullcloud/NcBridge;

    iget-object v5, v5, Lcom/meridian/nullcloud/NcBridge;->live:Ljava/util/Map;

    iget-object v6, p0, Lcom/meridian/nullcloud/NcBridge$3;->val$id:Ljava/lang/String;

    invoke-interface {v5, v6}, Ljava/util/Map;->remove(Ljava/lang/Object;)Ljava/lang/Object;

    monitor-exit v4
    :try_end_5
    .catchall {:try_start_5 .. :try_end_5} :catchall_2

    .line 221
    if-eqz v2, :cond_0

    :try_start_6
    invoke-virtual {v2}, Ljava/net/HttpURLConnection;->disconnect()V
    :try_end_6
    .catch Ljava/lang/Throwable; {:try_start_6 .. :try_end_6} :catch_3

    .line 223
    :cond_0
    :goto_3
    iget-object v2, p0, Lcom/meridian/nullcloud/NcBridge$3;->this$0:Lcom/meridian/nullcloud/NcBridge;

    const-string v4, "ncLlmDone"

    const/4 v5, 0x3

    new-array v5, v5, [Ljava/lang/String;

    iget-object v6, p0, Lcom/meridian/nullcloud/NcBridge$3;->val$id:Ljava/lang/String;

    invoke-static {v6}, Lcom/meridian/nullcloud/NcBridge;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    aput-object v6, v5, v3

    invoke-static {v1}, Ljava/lang/String;->valueOf(I)Ljava/lang/String;

    move-result-object v1

    aput-object v1, v5, v13

    invoke-static {v0}, Lcom/meridian/nullcloud/NcBridge;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    aput-object v0, v5, v14

    invoke-virtual {v2, v4, v5}, Lcom/meridian/nullcloud/NcBridge;->cb(Ljava/lang/String;[Ljava/lang/String;)V

    .line 224
    return-void

    .line 198
    :catchall_0
    move-exception v0

    :try_start_7
    monitor-exit v1
    :try_end_7
    .catchall {:try_start_7 .. :try_end_7} :catchall_0

    :try_start_8
    throw v0
    :try_end_8
    .catch Ljava/lang/Throwable; {:try_start_8 .. :try_end_8} :catch_1
    .catchall {:try_start_8 .. :try_end_8} :catchall_3

    .line 217
    :catch_1
    move-exception v0

    move v1, v3

    goto :goto_2

    .line 207
    :cond_1
    :try_start_9
    invoke-virtual {v2}, Ljava/net/HttpURLConnection;->getInputStream()Ljava/io/InputStream;

    move-result-object v4

    goto/16 :goto_0

    .line 215
    :cond_2
    invoke-virtual {v5}, Ljava/io/Reader;->close()V
    :try_end_9
    .catch Ljava/lang/Throwable; {:try_start_9 .. :try_end_9} :catch_0
    .catchall {:try_start_9 .. :try_end_9} :catchall_3

    .line 220
    :cond_3
    iget-object v4, p0, Lcom/meridian/nullcloud/NcBridge$3;->this$0:Lcom/meridian/nullcloud/NcBridge;

    iget-object v4, v4, Lcom/meridian/nullcloud/NcBridge;->live:Ljava/util/Map;

    monitor-enter v4

    :try_start_a
    iget-object v5, p0, Lcom/meridian/nullcloud/NcBridge$3;->this$0:Lcom/meridian/nullcloud/NcBridge;

    iget-object v5, v5, Lcom/meridian/nullcloud/NcBridge;->live:Ljava/util/Map;

    iget-object v6, p0, Lcom/meridian/nullcloud/NcBridge$3;->val$id:Ljava/lang/String;

    invoke-interface {v5, v6}, Ljava/util/Map;->remove(Ljava/lang/Object;)Ljava/lang/Object;

    monitor-exit v4
    :try_end_a
    .catchall {:try_start_a .. :try_end_a} :catchall_1

    .line 221
    if-eqz v2, :cond_0

    :try_start_b
    invoke-virtual {v2}, Ljava/net/HttpURLConnection;->disconnect()V
    :try_end_b
    .catch Ljava/lang/Throwable; {:try_start_b .. :try_end_b} :catch_2

    goto :goto_3

    :catch_2
    move-exception v2

    goto :goto_3

    .line 220
    :catchall_1
    move-exception v0

    :try_start_c
    monitor-exit v4
    :try_end_c
    .catchall {:try_start_c .. :try_end_c} :catchall_1

    throw v0

    :catchall_2
    move-exception v0

    :try_start_d
    monitor-exit v4
    :try_end_d
    .catchall {:try_start_d .. :try_end_d} :catchall_2

    throw v0

    :catchall_3
    move-exception v0

    iget-object v1, p0, Lcom/meridian/nullcloud/NcBridge$3;->this$0:Lcom/meridian/nullcloud/NcBridge;

    iget-object v1, v1, Lcom/meridian/nullcloud/NcBridge;->live:Ljava/util/Map;

    monitor-enter v1

    :try_start_e
    iget-object v3, p0, Lcom/meridian/nullcloud/NcBridge$3;->this$0:Lcom/meridian/nullcloud/NcBridge;

    iget-object v3, v3, Lcom/meridian/nullcloud/NcBridge;->live:Ljava/util/Map;

    iget-object v4, p0, Lcom/meridian/nullcloud/NcBridge$3;->val$id:Ljava/lang/String;

    invoke-interface {v3, v4}, Ljava/util/Map;->remove(Ljava/lang/Object;)Ljava/lang/Object;

    monitor-exit v1
    :try_end_e
    .catchall {:try_start_e .. :try_end_e} :catchall_4

    .line 221
    if-eqz v2, :cond_4

    :try_start_f
    invoke-virtual {v2}, Ljava/net/HttpURLConnection;->disconnect()V
    :try_end_f
    .catch Ljava/lang/Throwable; {:try_start_f .. :try_end_f} :catch_4

    .line 222
    :cond_4
    :goto_4
    throw v0

    .line 220
    :catchall_4
    move-exception v0

    :try_start_10
    monitor-exit v1
    :try_end_10
    .catchall {:try_start_10 .. :try_end_10} :catchall_4

    throw v0

    .line 221
    :catch_3
    move-exception v2

    goto :goto_3

    :catch_4
    move-exception v1

    goto :goto_4
.end method
