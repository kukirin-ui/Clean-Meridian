.class final Lcom/meridian/nullcloud/NcPdf;
.super Ljava/lang/Object;
.source "NcPdf.java"


# annotations
.annotation system Ldalvik/annotation/MemberClasses;
    value = {
        Lcom/meridian/nullcloud/NcPdf$Result;
    }
.end annotation


# static fields
.field static final MAX_CHARS:I = 0x61a80

.field static final MAX_PAGES:I = 0x78


# direct methods
.method constructor <init>()V
    .locals 0

    .prologue
    .line 15
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method

.method static extract(Landroid/content/Context;Landroid/net/Uri;Ljava/io/File;)Lcom/meridian/nullcloud/NcPdf$Result;
    .locals 11

    .prologue
    const/4 v2, 0x0

    const/4 v0, 0x0

    const v10, 0x61a80

    .line 45
    new-instance v1, Lcom/meridian/nullcloud/NcPdf$Result;

    invoke-direct {v1}, Lcom/meridian/nullcloud/NcPdf$Result;-><init>()V

    .line 46
    sget v3, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v4, 0x23

    if-ge v3, v4, :cond_0

    .line 47
    const-string v0, "Reading PDF text needs Android 15 or newer. Copy the text and paste it instead."

    iput-object v0, v1, Lcom/meridian/nullcloud/NcPdf$Result;->error:Ljava/lang/String;

    move-object v0, v1

    .line 79
    :goto_0
    return-object v0

    .line 53
    :cond_0
    if-eqz p2, :cond_4

    const/high16 v3, 0x10000000

    :try_start_0
    invoke-static {p2, v3}, Landroid/os/ParcelFileDescriptor;->open(Ljava/io/File;I)Landroid/os/ParcelFileDescriptor;
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_7
    .catchall {:try_start_0 .. :try_end_0} :catchall_1

    move-result-object v4

    .line 54
    :goto_1
    :try_start_1
    new-instance v3, Landroid/graphics/pdf/PdfRenderer;

    invoke-direct {v3, v4}, Landroid/graphics/pdf/PdfRenderer;-><init>(Landroid/os/ParcelFileDescriptor;)V
    :try_end_1
    .catch Ljava/lang/Throwable; {:try_start_1 .. :try_end_1} :catch_8
    .catchall {:try_start_1 .. :try_end_1} :catchall_2

    .line 55
    :try_start_2
    invoke-virtual {v3}, Landroid/graphics/pdf/PdfRenderer;->getPageCount()I

    move-result v5

    .line 56
    iput v5, v1, Lcom/meridian/nullcloud/NcPdf$Result;->pages:I

    .line 57
    new-instance v6, Ljava/lang/StringBuilder;

    invoke-direct {v6}, Ljava/lang/StringBuilder;-><init>()V

    move v2, v0

    .line 58
    :goto_2
    if-ge v2, v5, :cond_6

    const/16 v0, 0x78

    if-ge v2, v0, :cond_6

    invoke-virtual {v6}, Ljava/lang/StringBuilder;->length()I

    move-result v0

    if-ge v0, v10, :cond_6

    .line 59
    invoke-virtual {v3, v2}, Landroid/graphics/pdf/PdfRenderer;->openPage(I)Landroid/graphics/pdf/PdfRenderer$Page;
    :try_end_2
    .catch Ljava/lang/Throwable; {:try_start_2 .. :try_end_2} :catch_0
    .catchall {:try_start_2 .. :try_end_2} :catchall_3

    move-result-object v7

    .line 61
    :try_start_3
    invoke-virtual {v7}, Landroid/graphics/pdf/PdfRenderer$Page;->getTextContents()Ljava/util/List;

    move-result-object v0

    .line 62
    if-eqz v0, :cond_5

    invoke-interface {v0}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object v8

    :cond_1
    :goto_3
    invoke-interface {v8}, Ljava/util/Iterator;->hasNext()Z

    move-result v0

    if-eqz v0, :cond_5

    invoke-interface {v8}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/graphics/pdf/content/PdfPageTextContent;

    .line 63
    invoke-virtual {v0}, Landroid/graphics/pdf/content/PdfPageTextContent;->getText()Ljava/lang/String;

    move-result-object v0

    .line 64
    if-eqz v0, :cond_1

    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v9

    if-lez v9, :cond_1

    invoke-virtual {v6, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const/16 v9, 0xa

    invoke-virtual {v0, v9}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;
    :try_end_3
    .catchall {:try_start_3 .. :try_end_3} :catchall_0

    goto :goto_3

    .line 67
    :catchall_0
    move-exception v0

    :try_start_4
    invoke-virtual {v7}, Landroid/graphics/pdf/PdfRenderer$Page;->close()V

    .line 68
    throw v0
    :try_end_4
    .catch Ljava/lang/Throwable; {:try_start_4 .. :try_end_4} :catch_0
    .catchall {:try_start_4 .. :try_end_4} :catchall_3

    .line 73
    :catch_0
    move-exception v0

    move-object v0, v3

    .line 74
    :goto_4
    :try_start_5
    const-string v2, "Could not read that PDF."

    iput-object v2, v1, Lcom/meridian/nullcloud/NcPdf$Result;->error:Ljava/lang/String;
    :try_end_5
    .catchall {:try_start_5 .. :try_end_5} :catchall_4

    .line 76
    if-eqz v0, :cond_2

    :try_start_6
    invoke-virtual {v0}, Landroid/graphics/pdf/PdfRenderer;->close()V
    :try_end_6
    .catch Ljava/lang/Throwable; {:try_start_6 .. :try_end_6} :catch_3

    .line 77
    :cond_2
    :goto_5
    if-eqz v4, :cond_3

    :try_start_7
    invoke-virtual {v4}, Landroid/os/ParcelFileDescriptor;->close()V
    :try_end_7
    .catch Ljava/lang/Throwable; {:try_start_7 .. :try_end_7} :catch_4

    :cond_3
    :goto_6
    move-object v0, v1

    .line 79
    goto :goto_0

    .line 53
    :cond_4
    :try_start_8
    invoke-virtual {p0}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v3

    const-string v4, "r"

    invoke-virtual {v3, p1, v4}, Landroid/content/ContentResolver;->openFileDescriptor(Landroid/net/Uri;Ljava/lang/String;)Landroid/os/ParcelFileDescriptor;
    :try_end_8
    .catch Ljava/lang/Throwable; {:try_start_8 .. :try_end_8} :catch_7
    .catchall {:try_start_8 .. :try_end_8} :catchall_1

    move-result-object v4

    goto :goto_1

    .line 67
    :cond_5
    :try_start_9
    invoke-virtual {v7}, Landroid/graphics/pdf/PdfRenderer$Page;->close()V

    .line 69
    const/16 v0, 0xa

    invoke-virtual {v6, v0}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    .line 58
    add-int/lit8 v0, v2, 0x1

    move v2, v0

    goto :goto_2

    .line 71
    :cond_6
    invoke-virtual {v6}, Ljava/lang/StringBuilder;->length()I

    move-result v0

    if-le v0, v10, :cond_9

    const/4 v0, 0x0

    const v2, 0x61a80

    invoke-virtual {v6, v0, v2}, Ljava/lang/StringBuilder;->substring(II)Ljava/lang/String;

    move-result-object v0

    :goto_7
    iput-object v0, v1, Lcom/meridian/nullcloud/NcPdf$Result;->text:Ljava/lang/String;

    .line 72
    iget-object v0, v1, Lcom/meridian/nullcloud/NcPdf$Result;->text:Ljava/lang/String;

    invoke-virtual {v0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v0

    const/16 v2, 0x14

    if-ge v0, v2, :cond_7

    const-string v0, "This PDF has no readable text (it may be scanned images)."

    iput-object v0, v1, Lcom/meridian/nullcloud/NcPdf$Result;->error:Ljava/lang/String;
    :try_end_9
    .catch Ljava/lang/Throwable; {:try_start_9 .. :try_end_9} :catch_0
    .catchall {:try_start_9 .. :try_end_9} :catchall_3

    .line 76
    :cond_7
    if-eqz v3, :cond_8

    :try_start_a
    invoke-virtual {v3}, Landroid/graphics/pdf/PdfRenderer;->close()V
    :try_end_a
    .catch Ljava/lang/Throwable; {:try_start_a .. :try_end_a} :catch_2

    .line 77
    :cond_8
    :goto_8
    if-eqz v4, :cond_3

    :try_start_b
    invoke-virtual {v4}, Landroid/os/ParcelFileDescriptor;->close()V
    :try_end_b
    .catch Ljava/lang/Throwable; {:try_start_b .. :try_end_b} :catch_1

    goto :goto_6

    :catch_1
    move-exception v0

    goto :goto_6

    .line 71
    :cond_9
    :try_start_c
    invoke-virtual {v6}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;
    :try_end_c
    .catch Ljava/lang/Throwable; {:try_start_c .. :try_end_c} :catch_0
    .catchall {:try_start_c .. :try_end_c} :catchall_3

    move-result-object v0

    goto :goto_7

    .line 76
    :catchall_1
    move-exception v0

    move-object v1, v0

    move-object v3, v2

    move-object v4, v2

    :goto_9
    if-eqz v3, :cond_a

    :try_start_d
    invoke-virtual {v3}, Landroid/graphics/pdf/PdfRenderer;->close()V
    :try_end_d
    .catch Ljava/lang/Throwable; {:try_start_d .. :try_end_d} :catch_5

    .line 77
    :cond_a
    :goto_a
    if-eqz v4, :cond_b

    :try_start_e
    invoke-virtual {v4}, Landroid/os/ParcelFileDescriptor;->close()V
    :try_end_e
    .catch Ljava/lang/Throwable; {:try_start_e .. :try_end_e} :catch_6

    .line 78
    :cond_b
    :goto_b
    throw v1

    .line 76
    :catch_2
    move-exception v0

    goto :goto_8

    :catch_3
    move-exception v0

    goto :goto_5

    .line 77
    :catch_4
    move-exception v0

    goto :goto_6

    .line 76
    :catch_5
    move-exception v0

    goto :goto_a

    .line 77
    :catch_6
    move-exception v0

    goto :goto_b

    .line 76
    :catchall_2
    move-exception v0

    move-object v1, v0

    move-object v3, v2

    goto :goto_9

    :catchall_3
    move-exception v0

    move-object v1, v0

    goto :goto_9

    :catchall_4
    move-exception v1

    move-object v3, v0

    goto :goto_9

    .line 73
    :catch_7
    move-exception v0

    move-object v0, v2

    move-object v4, v2

    goto/16 :goto_4

    :catch_8
    move-exception v0

    move-object v0, v2

    goto/16 :goto_4
.end method

.method static meta(Landroid/content/Context;Landroid/net/Uri;)[Ljava/lang/String;
    .locals 10

    .prologue
    const/4 v8, 0x0

    .line 26
    const-string v9, "document"

    .line 27
    const-wide/16 v6, -0x1

    .line 30
    :try_start_0
    invoke-virtual {p0}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v0

    const/4 v2, 0x0

    const/4 v3, 0x0

    const/4 v4, 0x0

    const/4 v5, 0x0

    move-object v1, p1

    invoke-virtual/range {v0 .. v5}, Landroid/content/ContentResolver;->query(Landroid/net/Uri;[Ljava/lang/String;Ljava/lang/String;[Ljava/lang/String;Ljava/lang/String;)Landroid/database/Cursor;
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    move-result-object v3

    .line 31
    if-eqz v3, :cond_5

    :try_start_1
    invoke-interface {v3}, Landroid/database/Cursor;->moveToFirst()Z

    move-result v0

    if-eqz v0, :cond_5

    .line 32
    const-string v0, "_display_name"

    invoke-interface {v3, v0}, Landroid/database/Cursor;->getColumnIndex(Ljava/lang/String;)I

    move-result v0

    .line 33
    if-ltz v0, :cond_4

    invoke-interface {v3, v0}, Landroid/database/Cursor;->getString(I)Ljava/lang/String;

    move-result-object v1

    if-eqz v1, :cond_4

    invoke-interface {v3, v0}, Landroid/database/Cursor;->getString(I)Ljava/lang/String;
    :try_end_1
    .catch Ljava/lang/Throwable; {:try_start_1 .. :try_end_1} :catch_4
    .catchall {:try_start_1 .. :try_end_1} :catchall_1

    move-result-object v9

    move-object v2, v9

    .line 34
    :goto_0
    :try_start_2
    const-string v0, "_size"

    invoke-interface {v3, v0}, Landroid/database/Cursor;->getColumnIndex(Ljava/lang/String;)I

    move-result v0

    .line 35
    if-ltz v0, :cond_3

    invoke-interface {v3, v0}, Landroid/database/Cursor;->getLong(I)J
    :try_end_2
    .catch Ljava/lang/Throwable; {:try_start_2 .. :try_end_2} :catch_5
    .catchall {:try_start_2 .. :try_end_2} :catchall_1

    move-result-wide v6

    move-wide v0, v6

    .line 39
    :goto_1
    if-eqz v3, :cond_0

    :try_start_3
    invoke-interface {v3}, Landroid/database/Cursor;->close()V
    :try_end_3
    .catch Ljava/lang/Throwable; {:try_start_3 .. :try_end_3} :catch_2

    .line 41
    :cond_0
    :goto_2
    const/4 v3, 0x2

    new-array v3, v3, [Ljava/lang/String;

    const/4 v4, 0x0

    aput-object v2, v3, v4

    const/4 v2, 0x1

    invoke-static {v0, v1}, Ljava/lang/String;->valueOf(J)Ljava/lang/String;

    move-result-object v0

    aput-object v0, v3, v2

    return-object v3

    .line 37
    :catch_0
    move-exception v0

    move-object v0, v8

    move-object v2, v9

    .line 39
    :goto_3
    if-eqz v0, :cond_2

    :try_start_4
    invoke-interface {v0}, Landroid/database/Cursor;->close()V
    :try_end_4
    .catch Ljava/lang/Throwable; {:try_start_4 .. :try_end_4} :catch_1

    move-wide v0, v6

    goto :goto_2

    :catch_1
    move-exception v0

    move-wide v0, v6

    goto :goto_2

    :catchall_0
    move-exception v0

    move-object v3, v8

    :goto_4
    if-eqz v3, :cond_1

    :try_start_5
    invoke-interface {v3}, Landroid/database/Cursor;->close()V
    :try_end_5
    .catch Ljava/lang/Throwable; {:try_start_5 .. :try_end_5} :catch_3

    .line 40
    :cond_1
    :goto_5
    throw v0

    .line 39
    :catch_2
    move-exception v3

    goto :goto_2

    :catch_3
    move-exception v1

    goto :goto_5

    :catchall_1
    move-exception v0

    goto :goto_4

    .line 37
    :catch_4
    move-exception v0

    move-object v0, v3

    move-object v2, v9

    goto :goto_3

    :catch_5
    move-exception v0

    move-object v0, v3

    goto :goto_3

    :cond_2
    move-wide v0, v6

    goto :goto_2

    :cond_3
    move-wide v0, v6

    goto :goto_1

    :cond_4
    move-object v2, v9

    goto :goto_0

    :cond_5
    move-wide v0, v6

    move-object v2, v9

    goto :goto_1
.end method
