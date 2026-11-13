.class public final Lcom/meridian/shell/Q;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic a:Landroid/view/inputmethod/InputMethodManager;

.field public final synthetic b:Lcom/meridian/shell/S;


# direct methods
.method public constructor <init>(Lcom/meridian/shell/S;Landroid/view/inputmethod/InputMethodManager;)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/meridian/shell/Q;->b:Lcom/meridian/shell/S;

    iput-object p2, p0, Lcom/meridian/shell/Q;->a:Landroid/view/inputmethod/InputMethodManager;

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 3

    iget-object v0, p0, Lcom/meridian/shell/Q;->b:Lcom/meridian/shell/S;

    iget-object v0, v0, Lcom/meridian/shell/S;->a:Lcom/meridian/shell/MainActivity$Deck;

    iget-object v0, v0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    iget-object v0, v0, Lcom/meridian/shell/MainActivity;->b:Landroid/webkit/WebView;

    const/4 v1, 0x1

    iget-object v2, p0, Lcom/meridian/shell/Q;->a:Landroid/view/inputmethod/InputMethodManager;

    invoke-virtual {v2, v0, v1}, Landroid/view/inputmethod/InputMethodManager;->showSoftInput(Landroid/view/View;I)Z

    return-void
.end method
