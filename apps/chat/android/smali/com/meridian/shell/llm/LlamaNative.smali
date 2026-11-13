.class public final Lcom/meridian/shell/llm/LlamaNative;
.super Ljava/lang/Object;
.source "SourceFile"


# annotations
.annotation system Ldalvik/annotation/MemberClasses;
    value = {
        Lcom/meridian/shell/llm/LlamaNative$PieceSink;
    }
.end annotation


# static fields
.field public static volatile a:Ljava/lang/Throwable;

.field public static volatile b:Z


# direct methods
.method public static native nativeCancel(J)V
.end method

.method public static native nativeChat(J[[B[[BIF[[BLcom/meridian/shell/llm/LlamaNative$PieceSink;)[[B
.end method

.method public static native nativeDescribe(J)[B
.end method

.method public static native nativeFree(J)V
.end method

.method public static native nativeInit(Ljava/lang/String;)V
.end method

.method public static native nativeLoad([BII)J
.end method
